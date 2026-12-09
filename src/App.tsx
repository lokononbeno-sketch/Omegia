import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AppErrorBoundary from './components/AppErrorBoundary'
import supabase from './lib/supabase'
import { getOrCreateConversation } from './lib/chat'
import { usePresence } from './lib/presence'
import { resetSaved } from './lib/saved'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import AuthScreen from './components/AuthScreen'
import OmegiaEye from './components/OmegiaEye'
import UpdateBanner from './components/UpdateBanner'
import Feed from './components/Feed/Feed'
import ChatApp from './components/Messaging/ChatApp'
import AutoReplyModal from './components/Messaging/AutoReplyModal'
import StoryViewerModal from './components/Stories/StoryViewerModal'
import CreateStoryModal from './components/Stories/CreateStoryModal'
import AdminDashboard from './components/Admin/AdminDashboard'
import ProfilePage from './components/Profile/ProfilePage'
import NotificationsDrawer from './components/Notifications/NotificationsDrawer'
import MenuDrawer from './components/Menu/MenuDrawer'
import StatusPage from './components/Status/StatusPage'
import GroupsPages from './components/Groups/GroupsPages'
import FriendsPage from './components/Social/FriendsPage'
import DashboardPage from './components/Social/DashboardPage'
import SavedPage from './components/Social/SavedPage'
import MemoriesPage from './components/Social/MemoriesPage'
import EventsPage from './components/Social/EventsPage'
import ReelsPage from './components/Social/ReelsPage'
import AdsPage from './components/Social/AdsPage'
import SupportPage from './components/Social/SupportPage'
import SettingsPage from './components/Social/SettingsPage'
import SearchPage from './components/Social/SearchPage'
import AfricanShop from './components/Shop/AfricanShop'
import TabCustomization from './components/Social/TabCustomization'
import CoreHome from './core/CoreHome'
import { ExperienceProvider } from './experiences/ExperienceContext'
const AvatarStudio = lazy(() => import('./components/Social/OmegiaExtras').then((m) => ({ default: m.AvatarStudio })))
const GamesHub = lazy(() => import('./components/Social/GamesCenter'))
const ThreadsPage = lazy(() => import('./components/Social/OmegiaExtras').then((m) => ({ default: m.ThreadsPage })))
const PokesPage = lazy(() => import('./components/Social/OmegiaExtras').then((m) => ({ default: m.PokesPage })))
const DiscoverPage = lazy(() => import('./components/Social/OmegiaExtras').then((m) => ({ default: m.DiscoverPage })))

function MainApp() {
  const { user, profile, loading, recovery, refreshProfile } = useAuth() as any
  const [tab, setTab] = useState('feed')
  const [composerOpen, setComposerOpen] = useState(false)
  const [posts, setPosts] = useState<any[]>([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [stories, setStories] = useState<any[]>([])
  const [storyGroup, setStoryGroup] = useState<any>(null)
  const [storyModal, setStoryModal] = useState(false)
  const [viewProfile, setViewProfile] = useState<any>(null)
  const [chatConv, setChatConv] = useState<string | null>(null)
  const [pending, setPending] = useState(0)
  const [drawer, setDrawer] = useState(false)
  const [groupsKind, setGroupsKind] = useState('group')
  const [autoOpen, setAutoOpen] = useState(false)
  const [settingsPanel, setSettingsPanel] = useState<string | null>(null)
  const [friendIds, setFriendIds] = useState<string[]>([])
  const online = usePresence(profile?.id)

  const fetchPosts = useCallback(async () => {
    const { data, error } = await supabase.from('posts').select('*, author:profiles!author_id(*), reactions:post_reactions(user_id,reaction), comments:post_comments(count)').order('created_at', { ascending: false }).limit(60)
    if (!error) setPosts(data || [])
    setLoadingPosts(false)
  }, [])
  const fetchStories = useCallback(async () => {
    const { data, error } = await supabase.from('stories').select('*, author:profiles!author_id(*)').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: true })
    if (!error) setStories(data || [])
  }, [])
  const fetchPending = useCallback(async () => {
    if (!profile?.id) return
    const [{ count: friendCount }, { count: pokeCount }] = await Promise.all([
      supabase.from('friend_requests').select('id', { count: 'exact', head: true }).eq('recipient_id', profile.id).eq('status', 'pending'),
      supabase.from('omegia_pokes').select('id', { count: 'exact', head: true }).eq('recipient_id', profile.id).is('seen_at', null),
    ])
    setPending((friendCount || 0) + (pokeCount || 0))
  }, [profile?.id])
  const fetchFriends = useCallback(async () => {
    if (!profile?.id) return
    const me = profile.id
    const { data } = await supabase.from('friend_requests').select('sender_id, recipient_id').eq('status', 'accepted').or(`sender_id.eq.${me},recipient_id.eq.${me}`)
    setFriendIds((data || []).map((r: any) => (r.sender_id === me ? r.recipient_id : r.sender_id)))
  }, [profile?.id])

  useEffect(() => { resetSaved() }, [profile?.id])
  useEffect(() => {
    if (!profile?.id) return undefined
    fetchPosts(); fetchStories(); fetchPending(); fetchFriends()
    const channel = supabase.channel('om-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => fetchPosts())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, () => fetchStories())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, () => { fetchPending(); fetchFriends() })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'omegia_pokes', filter: `recipient_id=eq.${profile.id}` }, () => fetchPending())
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'omegia_pokes', filter: `recipient_id=eq.${profile.id}` }, () => fetchPending())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [profile?.id])

  const goTab = (t: string, extra?: string) => {
    // L'ancien fil social reste conservé en interne pour compatibilité, mais CORE est désormais l'accueil public.
    const destination = t
    if (destination === 'profile') setViewProfile(null)
    if (destination === 'groups' && extra) setGroupsKind(extra)
    if (destination === 'settings') setSettingsPanel(extra || null)
    if (extra === 'create-post') setComposerOpen(true)
    setDrawer(false)
    setTab(destination)
  }
  const openProfile = (p: any) => { if (!p) return; setViewProfile(p); setTab('profile') }
  const startChat = async (otherId: string) => {
    try { const id = await getOrCreateConversation(profile.id, otherId); setChatConv(id); setTab('chat') }
    catch (e) { window.alert('Impossible d’ouvrir la discussion : ' + ((e as any)?.message || e)) }
  }
  const replyToStory = async (story: any, text: string) => {
    if (story.author_id === profile.id) return
    try {
      const id = await getOrCreateConversation(profile.id, story.author_id)
      await supabase.from('messages').insert({ conversation_id: id, body: '↩️ Réponse à ta story : ' + text })
      setChatConv(id); setTab('chat')
    } catch (e) { /* la réponse n’a pas pu partir */ }
  }

  if (loading || (user && !profile && !recovery)) return <div className='min-h-screen flex items-center justify-center bg-slate-950 text-slate-300'><div className='flex flex-col items-center gap-4'><OmegiaEye size='large' showModal={false} /><p className='text-sm'>Préparation de ton espace OMEGIA…</p></div></div>
  if (!user || recovery) return <AuthScreen />
  const onlineCount = friendIds.filter((id) => online.includes(id)).length

  return (
    <div className='min-h-screen bg-slate-950 text-slate-100'>
      <Navbar setActiveTab={goTab} onMenu={() => setDrawer(true)} onCreatePost={() => goTab('feed', 'create-post')} />
      <main className='max-w-7xl mx-auto px-2 sm:px-4 pt-4 pb-24'>
        {tab === 'core' && <CoreHome setActiveTab={goTab} />}
        {tab === 'feed' && <Feed currentUser={profile} posts={posts} loading={loadingPosts} stories={stories} onChanged={fetchPosts} onCreateStory={() => setStoryModal(true)} onOpenStory={setStoryGroup} onOpenProfile={openProfile} openComposer={composerOpen} onComposerOpened={() => setComposerOpen(false)} />}
        {tab === 'chat' && <ChatApp currentUser={profile} openConversationId={chatConv} onOpened={() => setChatConv(null)} friendIds={friendIds} online={online} />}
        {tab === 'status' && <StatusPage currentUser={profile} onNavigate={goTab} />}
        {tab === 'groups' && <GroupsPages key={groupsKind} currentUser={profile} initialKind={groupsKind} />}
        {tab === 'notifications' && <NotificationsDrawer currentUser={profile} onChanged={() => { fetchPending(); fetchFriends() }} />}
        {tab === 'friends' && <FriendsPage friendIds={friendIds} online={online} onOpenProfile={openProfile} onStartChat={startChat} />}
        {tab === 'dashboard' && <DashboardPage currentUser={profile} friendCount={friendIds.length} />}
        {tab === 'saved' && <SavedPage currentUser={profile} onOpenProfile={openProfile} />}
        {tab === 'memories' && <MemoriesPage currentUser={profile} onOpenProfile={openProfile} />}
        {tab === 'events' && <EventsPage currentUser={profile} />}
        {tab === 'reels' && <ReelsPage currentUser={profile} friendIds={friendIds} onNavigate={goTab} />}
        {tab === 'ads' && <AdsPage currentUser={profile} />}
        {tab === 'support' && <SupportPage currentUser={profile} />}
        {tab === 'settings' && <SettingsPage key={settingsPanel || 'home'} currentUser={profile} initialPanel={settingsPanel} onNavigate={goTab} />}
        {tab === 'tabcustom' && <TabCustomization onBack={() => setTab('settings')} />}
        {tab === 'search' && <SearchPage currentUser={profile} onOpenProfile={openProfile} onNavigate={goTab} />}
        {tab === 'shop' && <AfricanShop onNavigate={goTab} />}
        {tab === 'avatars' && <Suspense fallback={<div className='py-12 text-center text-sm text-slate-400'>Chargement des avatars…</div>}><AvatarStudio currentUser={profile} onBack={() => setTab('core')} /></Suspense>}
        {tab === 'games' && <Suspense fallback={<div className='py-12 text-center text-sm text-slate-400'>Chargement des jeux…</div>}><GamesHub currentUser={profile} onBack={() => setTab('core')} /></Suspense>}
        {tab === 'threads' && <Suspense fallback={<div className='py-12 text-center text-sm text-slate-400'>Chargement des fils…</div>}><ThreadsPage currentUser={profile} onBack={() => setTab('core')} onOpenProfile={openProfile} /></Suspense>}
        {tab === 'pokes' && <Suspense fallback={<div className='py-12 text-center text-sm text-slate-400'>Chargement des pokes…</div>}><PokesPage currentUser={profile} onBack={() => setTab('core')} onOpenProfile={openProfile} /></Suspense>}
        {tab === 'discover' && <Suspense fallback={<div className='py-12 text-center text-sm text-slate-400'>Chargement des trouvailles…</div>}><DiscoverPage currentUser={profile} onBack={() => setTab('core')} onOpenProfile={openProfile} /></Suspense>}
        {tab === 'admin' && <AdminDashboard currentUser={profile} />}
        {tab === 'profile' && <ProfilePage profile={viewProfile || profile} currentUser={profile} posts={posts} onChanged={fetchPosts} onStartChat={startChat} onSaved={refreshProfile} friendIds={friendIds} onOpenProfile={openProfile} />}
      </main>
      <BottomNav activeTab={tab} setActiveTab={goTab} badge={pending} profile={profile} />
      <MenuDrawer open={drawer} onClose={() => setDrawer(false)} profile={profile} pending={pending} onlineCount={onlineCount} onNavigate={goTab} onAssistant={() => setAutoOpen(true)} />
      <AutoReplyModal isOpen={autoOpen} onClose={() => setAutoOpen(false)} currentUser={profile} onChanged={() => {}} />
      {storyGroup && <StoryViewerModal group={storyGroup} onClose={() => setStoryGroup(null)} onReply={replyToStory} />}
      <CreateStoryModal isOpen={storyModal} onClose={() => setStoryModal(false)} onCreated={fetchStories} currentUser={profile} />
    </div>
  )
}
export default function App() {
  return <AppErrorBoundary><AuthProvider><ExperienceProvider><UpdateBanner /><MainApp /></ExperienceProvider></AuthProvider></AppErrorBoundary>
}
