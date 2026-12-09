-- Correctif sécurité (déjà appliqué sur le projet Supabase).
-- Le droit d'exécution est accordé à PUBLIC : il faut le retirer aussi à PUBLIC, pas seulement à anon.
revoke execute on function public.community_cleanup() from public, anon, authenticated;
revoke execute on function public.omegia_is_admin() from public, anon;
revoke execute on function public.omegia_live_decide(uuid, boolean) from public, anon;
revoke execute on function public.omegia_premium_decide(uuid, boolean) from public, anon;
revoke execute on function public.omegia_reel_view(uuid) from public, anon;
revoke execute on function public.omegia_touch_streak() from public, anon;

grant execute on function public.omegia_is_admin() to authenticated;
grant execute on function public.omegia_live_decide(uuid, boolean) to authenticated;
grant execute on function public.omegia_premium_decide(uuid, boolean) to authenticated;
grant execute on function public.omegia_reel_view(uuid) to authenticated;
grant execute on function public.omegia_touch_streak() to authenticated;
