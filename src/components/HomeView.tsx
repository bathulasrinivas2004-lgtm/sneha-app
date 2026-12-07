import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Compass, MessageCircle, Plus, Search, Sparkles } from 'lucide-react';
import { DAILY_SUGGESTIONS } from '../data/characters';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';

interface HomeViewProps {
  onOpenProfile: (characterId: string) => void;
  onOpenChat: (characterId: string, prefillPrompt?: string) => void;
  onOpenDiscover: () => void;
  onOpenCreate: () => void;
}

export function HomeView({
  onOpenProfile,
  onOpenChat,
  onOpenDiscover,
  onOpenCreate,
}: HomeViewProps) {
  const { userProfile, allUnblockedCharacters, messagesByCharacter, relationships } = useSneha();
  const [searchQuery, setSearchQuery] = useState('');

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allUnblockedCharacters;
    return allUnblockedCharacters.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.languages.some((l) => l.toLowerCase().includes(q)) ||
        c.interests.some((i) => i.toLowerCase().includes(q))
    );
  }, [allUnblockedCharacters, searchQuery]);

  const activeConversations = useMemo(() => {
    return allUnblockedCharacters
      .filter((c) => (messagesByCharacter[c.id]?.length || 0) > 0)
      .map((c) => {
        const msgs = messagesByCharacter[c.id] || [];
        return {
          character: c,
          lastMessage: msgs[msgs.length - 1],
          relationship: relationships[c.id],
        };
      });
  }, [allUnblockedCharacters, messagesByCharacter, relationships]);

  const closeConnections = useMemo(() => {
    return allUnblockedCharacters
      .filter((c) => relationships[c.id])
      .sort((a, b) => (relationships[b.id]?.depthScore || 0) - (relationships[a.id]?.depthScore || 0));
  }, [allUnblockedCharacters, relationships]);

  const recommendedNew = useMemo(() => {
    return filteredCharacters.filter((c) => !relationships[c.id]);
  }, [filteredCharacters, relationships]);

  const trendingCharacters = useMemo(
    () => allUnblockedCharacters.filter((c) => c.trending),
    [allUnblockedCharacters]
  );

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
      {/* Hero Greeting + Search */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
              My World · {userProfile.preferredLanguage}
              {userProfile.preferredLanguage === 'Telugu' ? ` · ${userProfile.teluguDialect}` : ''}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14101F] dark:text-white">
              {greeting}, {userProfile.name}
            </h1>
            <p className="text-sm sm:text-base text-[#5E527C] dark:text-[#A99EC7]">
              Pick up a conversation, meet someone new, or shape your own AI character.
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => {
              triggerHaptic('medium');
              onOpenCreate();
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-[#6D28D9]/25 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Character</span>
          </motion.button>
        </div>

        {/* Search Input */}
        <div className="relative max-w-2xl">
          <Search className="w-4 h-4 text-[#7C709B] dark:text-[#988DB5] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, Telugu, mentor, bookstore, music..."
            aria-label="Search AI characters"
            className="w-full min-h-[48px] pl-11 pr-4 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 text-sm text-[#14101F] dark:text-white placeholder:text-[#867BA3] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/60 shadow-xs"
          />
        </div>
      </section>

      {/* Search Results Mode */}
      {searchQuery.trim() ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Search Results ({filteredCharacters.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setSearchQuery('');
              }}
              className="text-xs font-medium text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
            >
              Clear search
            </button>
          </div>
          {filteredCharacters.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-8 text-center space-y-2">
              <p className="text-sm font-medium">No characters match "{searchQuery}".</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Try searching by language, hobby, or create your own AI character.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCharacters.map((char) => (
                <motion.div
                  key={char.id}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    triggerHaptic('light');
                    onOpenProfile(char.id);
                  }}
                  className="cursor-pointer rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-4 flex items-center gap-3.5 hover:border-[#6D28D9]/30 transition-colors"
                >
                  <CharacterAvatar character={char} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">{char.name}</p>
                    <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA] truncate">
                      {char.role}
                    </p>
                    <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] line-clamp-1 mt-1">
                      {char.tagline}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Continue Conversations */}
          {activeConversations.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold tracking-tight">Continue Conversations</h2>
                <span className="text-xs text-[#6E6488] dark:text-[#9E94B8] tabular-nums">
                  {activeConversations.length} active
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeConversations.map(({ character, lastMessage, relationship }) => (
                  <motion.button
                    key={character.id}
                    whileTap={{ scale: 0.985 }}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      onOpenChat(character.id);
                    }}
                    className="w-full text-left rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-4 sm:p-5 flex items-center gap-4 hover:border-[#6D28D9]/35 transition-all shadow-xs"
                  >
                    <CharacterAvatar character={character} size="lg" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-base truncate text-[#14101F] dark:text-white">
                          {character.name}
                        </h3>
                        <span className="text-xs text-[#7C709B] dark:text-[#988DB5] shrink-0 tabular-nums">
                          {lastMessage?.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA] truncate">
                        AI Character · {relationship?.stage || 'First Meeting'}
                      </p>
                      <p className="text-sm text-[#4D4368] dark:text-[#C5BCD9] truncate">
                        {lastMessage?.sender === 'user' ? 'You: ' : ''}
                        {lastMessage?.text}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {/* Daily Conversation Suggestions */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight">Daily Conversation Starters</h2>
              <span className="text-xs text-[#6E6488] dark:text-[#9E94B8]">Tap to start chatting</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DAILY_SUGGESTIONS.map((item) => {
                const char = allUnblockedCharacters.find((c) => c.id === item.characterId);
                if (!char) return null;
                return (
                  <motion.button
                    key={item.id}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      onOpenChat(char.id, item.prompt);
                    }}
                    className="text-left rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-4 flex flex-col justify-between gap-4 hover:border-[#6D28D9]/35 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <CharacterAvatar character={char} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{char.name}</p>
                        <p className="text-[11px] text-[#7C709B] dark:text-[#988DB5] truncate">
                          {item.context}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-[#2A2240] dark:text-[#EAE5F7] leading-snug">
                      "{item.prompt}"
                    </p>
                    <div className="flex items-center justify-between text-xs font-medium text-[#6D28D9] dark:text-[#C4B5FD]">
                      <span>Send starter</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* Your Close Connections & Recently Met */}
          {closeConnections.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold tracking-tight">Your Connections</h2>
                <span className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                  Relationship progression
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {closeConnections.map((char) => {
                  const rel = relationships[char.id];
                  return (
                    <div
                      key={char.id}
                      className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 space-y-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <CharacterAvatar character={char} size="md" />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-base truncate">{char.name}</h3>
                          <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] truncate">
                            {rel.stage} · Met {rel.metAt}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5E527C] dark:text-[#B4A9CF]">Connection depth</span>
                          <span className="font-medium text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                            {rel.depthScore}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#EFEAF9] dark:bg-[#261D3D] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#6D28D9] dark:bg-[#8B5CF6] transition-all duration-500"
                            style={{ width: `${Math.max(8, rel.depthScore)}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            onOpenChat(char.id);
                          }}
                          className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            onOpenProfile(char.id);
                          }}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold"
                        >
                          Profile
                        </motion.button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Discover New People / Recommended */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Discover New People</h2>
                <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] mt-0.5">
                  Every character starts with a realistic first-meeting scene
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onOpenDiscover();
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:bg-[#EDE9FE]/70 dark:hover:bg-white/5 flex items-center gap-1 whitespace-nowrap sneha-press"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Explore all</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(recommendedNew.length > 0 ? recommendedNew : trendingCharacters)
                .slice(0, 6)
                .map((char) => (
                  <motion.article
                    key={char.id}
                    whileHover={{ y: -2 }}
                    className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 overflow-hidden flex flex-col justify-between shadow-xs"
                  >
                    <div
                      onClick={() => {
                        triggerHaptic('light');
                        onOpenProfile(char.id);
                      }}
                      className="cursor-pointer p-5 space-y-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <CharacterAvatar character={char} size="lg" />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-base truncate text-[#14101F] dark:text-white">
                            {char.name}
                          </h3>
                          <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA] mt-0.5">
                            AI Character · {char.age} · {char.languages.slice(0, 2).join(', ')}
                          </p>
                          <p className="text-xs text-[#7C709B] dark:text-[#988DB5] mt-1">
                            {char.firstMeetingScenario.setting} · {char.firstMeetingScenario.location}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-[#433A5C] dark:text-[#C8C0DC] leading-relaxed line-clamp-2">
                        {char.tagline}
                      </p>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center gap-2 border-t border-[#6D28D9]/8 dark:border-white/8">
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => {
                          triggerHaptic('medium');
                          onOpenChat(char.id);
                        }}
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#6D28D9] dark:hover:bg-[#5B21B6] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Meet {char.name.split(' ')[0]}</span>
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          onOpenProfile(char.id);
                        }}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold"
                      >
                        Details
                      </motion.button>
                    </div>
                  </motion.article>
                ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
