import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Brain,
  Compass,
  Home,
  MessageCircle,
  Plus,
  Settings,
} from 'lucide-react';
import { SnehaProvider, useSneha } from './context/SnehaContext';
import type { ActiveTab } from './types/sneha';
import { triggerHaptic } from './utils/haptics';
import { CharacterAvatar } from './components/CharacterAvatar';
import { OnboardingFlow } from './components/OnboardingFlow';
import { HomeView } from './components/HomeView';
import { DiscoverView } from './components/DiscoverView';
import { CharacterProfileView } from './components/CharacterProfileView';
import { ChatsHubView } from './components/ChatsHubView';
import { MemoryView } from './components/MemoryView';
import { CreateCharacterView } from './components/CreateCharacterView';
import { SettingsView } from './components/SettingsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'My World', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'chats', label: 'Chats', icon: MessageCircle },
  { id: 'memory', label: 'Memory', icon: Brain },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function SnehaShell() {
  const { userProfile, ensureFirstMeeting } = useSneha();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [profileCharacterId, setProfileCharacterId] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [prefillPrompt, setPrefillPrompt] = useState<string | undefined>(undefined);
  const [memoryCharacterId, setMemoryCharacterId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  if (!userProfile.onboardingCompleted) {
    return <OnboardingFlow />;
  }

  const navigateTab = (tab: ActiveTab) => {
    triggerHaptic('selection');
    setProfileCharacterId(null);
    setIsCreating(false);
    if (tab !== 'memory') setMemoryCharacterId(null);
    if (tab !== 'chats') setActiveChatId(null);
    setActiveTab(tab);
  };

  const openProfile = (characterId: string) => {
    setIsCreating(false);
    setProfileCharacterId(characterId);
  };

  const openChat = (characterId: string, prompt?: string) => {
    ensureFirstMeeting(characterId);
    setProfileCharacterId(null);
    setIsCreating(false);
    setActiveChatId(characterId);
    if (prompt) setPrefillPrompt(prompt);
    setActiveTab('chats');
  };

  const openMemory = (characterId?: string) => {
    setProfileCharacterId(null);
    setIsCreating(false);
    setMemoryCharacterId(characterId || null);
    setActiveTab('memory');
  };

  const openCreate = () => {
    setProfileCharacterId(null);
    setIsCreating(true);
  };

  const hideMobileBottomNav = activeTab === 'chats' && activeChatId !== null && !profileCharacterId && !isCreating;

  return (
    <div className="min-h-[100dvh] w-full flex bg-[#F7F5FC] dark:bg-[#0B0813] text-[#14101F] dark:text-[#F4F1FA]">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between bg-white dark:bg-[#120D1F] border-r border-[#6D28D9]/10 dark:border-white/10 p-5 sticky top-0 h-[100dvh]">
        <div className="space-y-7">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTab('home')}
            className="flex items-center gap-3 px-2 text-left sneha-press"
          >
            <div className="w-9 h-9 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-center font-bold text-base shadow-sm shadow-[#6D28D9]/30">
              S
            </div>
            <span className="text-xl font-bold tracking-tight whitespace-nowrap">Sneha</span>
          </button>

          {/* Primary Navigation */}
          <nav className="space-y-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = !isCreating && !profileCharacterId && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`relative w-full min-h-[46px] px-3.5 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap sneha-press ${
                    isActive
                      ? 'text-[#4C1D95] dark:text-white'
                      : 'text-[#5E527C] dark:text-[#A99EC7] hover:bg-[#F7F5FC] dark:hover:bg-white/5 hover:text-[#14101F] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-[#EDE9FE] dark:bg-[#281C4A] -z-10"
                    />
                  )}
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-[#6D28D9] dark:text-[#C4B5FD]' : ''
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Create Character Action */}
          <div className="space-y-2.5">
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => {
                triggerHaptic('medium');
                openCreate();
              }}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-[#6D28D9]/25 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create Character</span>
            </motion.button>
            <PWAInstallButton variant="sidebar" />
          </div>
        </div>

        {/* User Profile Footer */}
        <button
          type="button"
          onClick={() => navigateTab('settings')}
          className="w-full p-2.5 rounded-2xl hover:bg-[#F7F5FC] dark:hover:bg-white/5 flex items-center gap-3 text-left transition-colors sneha-press"
        >
          {userProfile.avatarUrl ? (
            <img
              src={userProfile.avatarUrl}
              alt={userProfile.name}
              className="w-10 h-10 rounded-full object-cover shrink-0 ring-1 ring-[#6D28D9]/20"
            />
          ) : (
            <CharacterAvatar
              character={{
                name: userProfile.name,
                initials: userProfile.name.slice(0, 2).toUpperCase() || 'SN',
                avatarAccent: '#6D28D9',
              }}
              size="sm"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{userProfile.name}</p>
            <p className="text-[11px] text-[#6E6488] dark:text-[#9E94B8] truncate">
              {userProfile.preferredLanguage}
            </p>
          </div>
        </button>
      </aside>

      {/* Main Content Canvas */}
      <main
        className={`flex-1 min-w-0 ${
          activeTab === 'chats' && !profileCharacterId && !isCreating
            ? ''
            : 'pb-20 lg:pb-0'
        }`}
      >
        {activeTab !== 'chats' && !isCreating && !profileCharacterId && (
          <PWAInstallButton variant="banner" />
        )}
        <AnimatePresence mode="wait">
          {isCreating ? (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <CreateCharacterView
                onBack={() => setIsCreating(false)}
                onCreated={(newId) => openChat(newId)}
              />
            </motion.div>
          ) : profileCharacterId ? (
            <motion.div
              key={`profile-${profileCharacterId}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <CharacterProfileView
                characterId={profileCharacterId}
                onBack={() => setProfileCharacterId(null)}
                onMeetCharacter={(id) => openChat(id)}
                onOpenMemory={(id) => openMemory(id)}
              />
            </motion.div>
          ) : activeTab === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <HomeView
                onOpenProfile={openProfile}
                onOpenChat={openChat}
                onOpenDiscover={() => navigateTab('discover')}
                onOpenCreate={openCreate}
              />
            </motion.div>
          ) : activeTab === 'discover' ? (
            <motion.div
              key="discover"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <DiscoverView
                onOpenProfile={openProfile}
                onOpenChat={openChat}
                onOpenCreate={openCreate}
              />
            </motion.div>
          ) : activeTab === 'chats' ? (
            <motion.div
              key="chats"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="h-full"
            >
              <ChatsHubView
                activeChatId={activeChatId}
                prefillPrompt={prefillPrompt}
                onConsumePrefill={() => setPrefillPrompt(undefined)}
                onSelectChat={(id) => setActiveChatId(id)}
                onOpenProfile={openProfile}
                onOpenMemory={openMemory}
                onOpenDiscover={() => navigateTab('discover')}
              />
            </motion.div>
          ) : activeTab === 'memory' ? (
            <motion.div
              key="memory"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <MemoryView
                initialCharacterId={memoryCharacterId}
                onOpenChat={(id) => openChat(id)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <SettingsView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Tab Bar (Compact Apple Frosted Bar <= 64px) */}
      {!hideMobileBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 sneha-frost border-t border-[#6D28D9]/12 dark:border-white/10 pb-safe"
        >
          <div className="grid grid-cols-5 h-16 items-center max-w-lg mx-auto px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = !isCreating && !profileCharacterId && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors sneha-press ${
                    isActive
                      ? 'text-[#6D28D9] dark:text-[#C4B5FD]'
                      : 'text-[#7A6E96] dark:text-[#8E84A8]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SnehaProvider>
      <OfflineIndicator />
      <SnehaShell />
    </SnehaProvider>
  );
}
