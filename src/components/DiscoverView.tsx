import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_LANGUAGES,
  type CharacterCategory,
  type LanguageOption,
} from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';

interface DiscoverViewProps {
  onOpenProfile: (characterId: string) => void;
  onOpenChat: (characterId: string) => void;
  onOpenCreate: () => void;
}

export function DiscoverView({ onOpenProfile, onOpenChat, onOpenCreate }: DiscoverViewProps) {
  const { allUnblockedCharacters, relationships, userProfile } = useSneha();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CharacterCategory>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<'All' | LanguageOption>('All');
  const [ageFilter, setAgeFilter] = useState<'all' | '20-25' | '26+'>('all');
  const [personalityFilter, setPersonalityFilter] = useState<string>('All');
  const [showFilters, setShowFilters] = useState(false);

  const personalityOptions = ['All', 'Warm', 'Witty', 'Thoughtful', 'Strategic', 'Hilarious', 'Serene', 'Imaginative'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allUnblockedCharacters.filter((c) => {
      if (selectedCategory !== 'All') {
        if (selectedCategory === 'Mentors') {
          const isMentor =
            c.category === 'Mentors' ||
            c.relationshipTypes.some((t) => t.toLowerCase().includes('mentor'));
          if (!isMentor) return false;
        } else if (selectedCategory === 'Language Partners') {
          const isLanguagePartner =
            c.category === 'Language Partners' ||
            c.relationshipTypes.some((t) => t.toLowerCase().includes('language partner'));
          if (!isLanguagePartner) return false;
        } else if (c.category !== selectedCategory) {
          return false;
        }
      }
      if (selectedLanguage !== 'All' && !c.languages.includes(selectedLanguage)) return false;
      if (ageFilter === '20-25' && (c.age < 20 || c.age > 25)) return false;
      if (ageFilter === '26+' && c.age < 26) return false;
      if (
        personalityFilter !== 'All' &&
        !c.personalityTraits.some((t) => t.toLowerCase() === personalityFilter.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.communicationStyle.toLowerCase().includes(q) ||
        c.interests.some((i) => i.toLowerCase().includes(q)) ||
        c.languages.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [allUnblockedCharacters, query, selectedCategory, selectedLanguage, ageFilter, personalityFilter]);

  const activeFilterCount =
    (selectedLanguage !== 'All' ? 1 : 0) +
    (ageFilter !== 'all' ? 1 : 0) +
    (personalityFilter !== 'All' ? 1 : 0);

  const clearFilters = () => {
    triggerHaptic('light');
    setQuery('');
    setSelectedCategory('All');
    setSelectedLanguage('All');
    setAgeFilter('all');
    setPersonalityFilter('All');
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
            Sneha Directory · AI Personalities
          </p>
          <h1 className="text-3xl font-bold tracking-tight mt-1">Discover People</h1>
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            triggerHaptic('medium');
            onOpenCreate();
          }}
          className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom AI</span>
        </motion.button>
      </div>

      {/* Search + Filter Toggle */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7C709B] dark:text-[#988DB5] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search personalities, languages, hobbies, styles..."
            aria-label="Search Discover People"
            className="w-full min-h-[46px] pl-11 pr-4 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/60"
          />
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setShowFilters((s) => !s);
          }}
          className={`min-h-[46px] px-4 rounded-2xl text-sm font-medium flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 ${
            showFilters || activeFilterCount > 0
              ? 'bg-[#EDE9FE] dark:bg-[#2B1D52] border-[#6D28D9] text-[#4C1D95] dark:text-white'
              : 'bg-white dark:bg-[#161124] border-[#6D28D9]/12 dark:border-white/10 text-[#3F3559] dark:text-[#D5CEE8]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </motion.button>
      </div>

      {/* Category Scroll Bar (Interactive Buttons) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['All', ...ALL_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setSelectedCategory(cat);
              }}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#6D28D9] text-white shadow-xs shadow-[#6D28D9]/25'
                  : 'bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 text-[#493F63] dark:text-[#C5BCD9] hover:border-[#6D28D9]/30'
              }`}
            >
              {cat}
            </motion.button>
          );
        })}
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 p-5 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Refine Discovery</h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#6D28D9] dark:text-[#C4B5FD] flex items-center gap-1 hover:underline"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset all</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => {
                  triggerHaptic('selection');
                  setSelectedLanguage(e.target.value as 'All' | LanguageOption);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
              >
                <option value="All">All Languages</option>
                {ALL_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                Fictional Character Age
              </label>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832]">
                {(['all', '20-25', '26+'] as const).map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setAgeFilter(range);
                    }}
                    className={`flex-1 min-h-[34px] rounded-lg text-xs font-medium transition-colors ${
                      ageFilter === range
                        ? 'bg-white dark:bg-[#2F244D] text-[#4C1D95] dark:text-white shadow-xs'
                        : 'text-[#6E6488] dark:text-[#9E94B8]'
                    }`}
                  >
                    {range === 'all' ? 'Any (18+)' : range}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                Personality Trait
              </label>
              <select
                value={personalityFilter}
                onChange={(e) => {
                  triggerHaptic('selection');
                  setPersonalityFilter(e.target.value);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
              >
                {personalityOptions.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>
      )}

      {selectedCategory === 'Girlfriend / Boyfriend' && (
        <div className="rounded-2xl bg-[#EDE9FE]/70 dark:bg-[#251A42] px-4 py-3 text-xs text-[#4C1D95] dark:text-[#DDD6FE]">
          Adult-only fictional characters (25+). Optional romantic progression is available only when
          18+ verification is enabled in Settings (currently {userProfile.isAdultConfirmed ? 'enabled' : 'disabled'}) and is never forced.
        </div>
      )}

      {/* Character Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-10 text-center space-y-3">
          <p className="text-base font-semibold">No characters found with these filters</p>
          <p className="text-sm text-[#6E6488] dark:text-[#9E94B8]">
            Reset filters or design your exact dream AI companion in Create Character.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={onOpenCreate}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold"
            >
              Create Custom Character
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((char) => {
            const rel = relationships[char.id];
            return (
              <motion.article
                key={char.id}
                layout
                className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div
                  onClick={() => {
                    triggerHaptic('light');
                    onOpenProfile(char.id);
                  }}
                  className="cursor-pointer space-y-3.5"
                >
                  <div className="flex items-center gap-3.5">
                    <CharacterAvatar character={char} size="lg" />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-bold truncate text-[#14101F] dark:text-white">
                        {char.name}
                      </h2>
                      <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA] truncate">
                        AI Character · {char.age} · {char.category}
                      </p>
                      <p className="text-xs text-[#7C709B] dark:text-[#988DB5] truncate mt-0.5">
                        {char.languages.join(' · ')}
                        {char.teluguDialect ? ` (${char.teluguDialect})` : ''}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#3F3559] dark:text-[#CCC4E0] leading-relaxed">
                    {char.tagline}
                  </p>

                  <div className="text-xs text-[#6E6488] dark:text-[#9E94B8] space-y-1 pt-1 border-t border-[#6D28D9]/8 dark:border-white/8">
                    <p className="truncate">
                      <span className="font-medium text-[#3F3559] dark:text-[#DED8EE]">
                        First meeting:
                      </span>{' '}
                      {char.firstMeetingScenario.title} ({char.firstMeetingScenario.setting})
                    </p>
                    <p className="truncate">
                      <span className="font-medium text-[#3F3559] dark:text-[#DED8EE]">
                        Style:
                      </span>{' '}
                      {char.communicationStyle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      onOpenChat(char.id);
                    }}
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
                  >
                    {rel ? `Continue (${rel.stage})` : 'Meet Character'}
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
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
