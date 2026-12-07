import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, Search, Sparkles } from 'lucide-react';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';
import { ChatView } from './ChatView';

interface ChatsHubViewProps {
  activeChatId: string | null;
  prefillPrompt?: string;
  onConsumePrefill?: () => void;
  onSelectChat: (characterId: string | null) => void;
  onOpenProfile: (characterId: string) => void;
  onOpenMemory: (characterId: string) => void;
  onOpenDiscover: () => void;
}

export function ChatsHubView({
  activeChatId,
  prefillPrompt,
  onConsumePrefill,
  onSelectChat,
  onOpenProfile,
  onOpenMemory,
  onOpenDiscover,
}: ChatsHubViewProps) {
  const { allUnblockedCharacters, messagesByCharacter, relationships } = useSneha();
  const [search, setSearch] = useState('');

  const conversationList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUnblockedCharacters
      .filter((c) => {
        if (!q) return true;
        return c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const aCount = messagesByCharacter[a.id]?.length || 0;
        const bCount = messagesByCharacter[b.id]?.length || 0;
        if (aCount > 0 && bCount === 0) return -1;
        if (bCount > 0 && aCount === 0) return 1;
        return (relationships[b.id]?.depthScore || 0) - (relationships[a.id]?.depthScore || 0);
      });
  }, [allUnblockedCharacters, messagesByCharacter, relationships, search]);

  const effectiveDesktopChatId = activeChatId || conversationList[0]?.id || null;

  return (
    <div
      className={`w-full ${
        activeChatId ? 'h-[100dvh]' : 'h-[calc(100dvh-64px)]'
      } lg:h-[100dvh] flex overflow-hidden`}
    >
      {/* Left Conversations List (always visible on lg:, visible on mobile when no activeChatId) */}
      <aside
        className={`${
          activeChatId ? 'hidden lg:flex' : 'flex'
        } w-full lg:w-[340px] xl:w-[360px] shrink-0 flex-col bg-white dark:bg-[#130E20] border-r border-[#6D28D9]/10 dark:border-white/10`}
      >
        <div className="p-4 sm:p-5 space-y-3 border-b border-[#6D28D9]/10 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
            <span className="text-xs text-[#6E6488] dark:text-[#9E94B8] tabular-nums">
              {conversationList.length} characters
            </span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-[#8579A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              aria-label="Search conversations"
              className="w-full min-h-[42px] pl-10 pr-3.5 rounded-2xl bg-[#F7F5FC] dark:bg-[#1E1633] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/60"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto sneha-scroll divide-y divide-[#6D28D9]/8 dark:divide-white/8">
          {conversationList.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <MessageCircle className="w-7 h-7 mx-auto text-[#6D28D9]/50" />
              <p className="text-sm font-medium">No conversations found</p>
              <button
                type="button"
                onClick={onOpenDiscover}
                className="min-h-[40px] px-4 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold"
              >
                Discover People
              </button>
            </div>
          ) : (
            conversationList.map((char) => {
              const msgs = messagesByCharacter[char.id] || [];
              const last = msgs[msgs.length - 1];
              const rel = relationships[char.id];
              const selected = (activeChatId || effectiveDesktopChatId) === char.id;
              return (
                <motion.button
                  key={char.id}
                  whileTap={{ scale: 0.99 }}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    onSelectChat(char.id);
                  }}
                  className={`w-full px-4 py-3.5 text-left flex items-center gap-3.5 transition-colors ${
                    selected
                      ? 'bg-[#F1ECFA] dark:bg-[#23193B]'
                      : 'hover:bg-[#FAF8FE] dark:hover:bg-white/4'
                  }`}
                >
                  <CharacterAvatar character={char} size="md" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold truncate text-[#14101F] dark:text-white">
                        {char.name}
                      </p>
                      <span className="text-[11px] text-[#7C709B] dark:text-[#988DB5] shrink-0 tabular-nums">
                        {last ? last.timestamp : 'New'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6D28D9] dark:text-[#A78BFA] truncate">
                      {rel ? rel.stage : `First meeting · ${char.firstMeetingScenario.setting}`}
                    </p>
                    <p className="text-xs text-[#5E527C] dark:text-[#A99EC7] truncate">
                      {last
                        ? `${last.sender === 'user' ? 'You: ' : ''}${last.text}`
                        : char.firstMeetingScenario.openingLine}
                    </p>
                  </div>
                </motion.button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Chat Pane */}
      <section className={`${activeChatId ? 'flex' : 'hidden lg:flex'} flex-1 min-w-0 h-full`}>
        {effectiveDesktopChatId ? (
          <ChatView
            characterId={activeChatId || effectiveDesktopChatId}
            prefillPrompt={prefillPrompt}
            onConsumePrefill={onConsumePrefill}
            onBack={activeChatId ? () => onSelectChat(null) : undefined}
            onOpenProfile={onOpenProfile}
            onOpenMemory={onOpenMemory}
            embedded
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 sneha-chat-canvas">
            <Sparkles className="w-8 h-8 text-[#6D28D9]" />
            <h2 className="text-lg font-bold">Start a Conversation</h2>
            <p className="text-sm text-[#5E527C] dark:text-[#A99EC7] max-w-sm">
              Choose an AI personality from the list or discover someone new in Sneha.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
