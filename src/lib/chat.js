import supabase from './supabase';

// Retrouve la conversation privée entre deux membres, ou la crée.
export async function getOrCreateConversation(me, other, channel = 'media') {
  const { data: mine } = await supabase.from('conversation_members').select('conversation_id').eq('user_id', me);
  const ids = (mine || []).map((r) => r.conversation_id);
  if (ids.length) {
    const { data: common } = await supabase
      .from('conversation_members')
      .select('conversation_id, conversations!inner(is_group)')
      .eq('user_id', other)
      .in('conversation_id', ids)
      .eq('conversations.is_group', false);
    if (common && common.length) return common[0].conversation_id;
  }
  const { data: conv, error } = await supabase.from('conversations').insert({ is_group: false, channel }).select('id').single();
  if (error) throw error;
  const { error: e2 } = await supabase.from('conversation_members').insert([
    { conversation_id: conv.id, user_id: me },
    { conversation_id: conv.id, user_id: other },
  ]);
  if (e2) throw e2;
  return conv.id;
}
