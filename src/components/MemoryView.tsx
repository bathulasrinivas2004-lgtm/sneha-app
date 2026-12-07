import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Brain, Check, Edit3, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import type { MemoryCategory } from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';

interface MemoryViewProps {
  initialCharacterId?: string | null;
  onOpenChat: (characterId: string) => void;
}

const MEMORY_CATEGORIES: { id: MemoryCategory; label: string }[] = [
  { id: 'personal', label: 'Personal Detail' },
  { id: 'interest', label: 'Interest' },
  { id: 'preference', label: 'Preference' },
  { id: 'moment', label: 'Shared Moment' },
];

export function MemoryView({ initialCharacterId = null, onOpenChat }: MemoryViewProps) {
  const {
    allUnblockedCharacters,
    memories,
    relationships,
    settings,
    updateSettings,
    addMemory,
    updateMemory,
    deleteMemory,
    clearMemoriesForCharacter,
    clearConversation,
  } = useSneha();

  const [selectedCharacterId, setSelectedCharacterId] = useState<string>(
    initialCharacterId || 'all'
  );
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('personal');
  const [targetCharForAdd, setTargetCharForAdd] = useState<string>(
    initialCharacterId || allUnblockedCharacters[0]?.id || ''
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editingCategory, setEditingCategory] = useState<MemoryCategory>('personal');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const visibleMemories = useMemo(() => {
    if (selectedCharacterId === 'all') return memories;
    return memories.filter((m) => m.characterId === selectedCharacterId);
  }, [memories, selectedCharacterId]);

  const activeRel = selectedCharacterId !== 'all' ? relationships[selectedCharacterId] : null;

  const handleAddMemory = () => {
    if (!newContent.trim() || !targetCharForAdd) return;
    triggerHaptic('success');
    addMemory(targetCharForAdd, newContent, newCategory);
    setNewContent('');
  };

  const startEdit = (id: string, content: string, category: MemoryCategory) => {
    triggerHaptic('light');
    setEditingId(id);
    setEditingText(content);
    setEditingCategory(category);
  };

  const saveEdit = () => {
    if (!editingId || !editingText.trim()) return;
    triggerHaptic('success');
    updateMemory(editingId, editingText, editingCategory);
    setEditingId(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
            Privacy-First Memory · Opt-In & Editable
          </p>
          <h1 className="text-3xl font-bold tracking-tight mt-1">Memory Vault</h1>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 px-4 py-2.5">
          <div className="text-xs">
            <p className="font-semibold">AI Memory</p>
            <p className="text-[#6E6488] dark:text-[#9E94B8]">
              {settings.memoryEnabled ? 'Characters remember context' : 'Paused for privacy'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.memoryEnabled}
            onClick={() => {
              triggerHaptic('selection');
              updateSettings({ memoryEnabled: !settings.memoryEnabled });
            }}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
              settings.memoryEnabled ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                settings.memoryEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Character Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setSelectedCharacterId('all');
          }}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            selectedCharacterId === 'all'
              ? 'bg-[#6D28D9] text-white'
              : 'bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 text-[#493F63] dark:text-[#C5BCD9]'
          }`}
        >
          All Characters ({memories.length})
        </button>
        {allUnblockedCharacters.map((c) => {
          const count = memories.filter((m) => m.characterId === c.id).length;
          const active = selectedCharacterId === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setSelectedCharacterId(c.id);
                setTargetCharForAdd(c.id);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#6D28D9] text-white'
                  : 'bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 text-[#493F63] dark:text-[#C5BCD9]'
              }`}
            >
              <span>{c.name.split(' ')[0]}</span>
              <span className="opacity-75 tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Add Memory & Shared Fictional Experiences */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
              <span>Add a Memory Note</span>
            </h2>
            <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
              Teach a character something important you want them to keep in mind.
            </p>
            <div className="space-y-3">
              <select
                value={targetCharForAdd}
                onChange={(e) => setTargetCharForAdd(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-xs font-medium"
              >
                {allUnblockedCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    For {c.name}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                {MEMORY_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setNewCategory(cat.id);
                    }}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                      newCategory === cat.id
                        ? 'bg-[#EDE9FE] dark:bg-[#2B1D52] border-[#6D28D9] text-[#4C1D95] dark:text-white'
                        : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#5E527C] dark:text-[#B4A9CF]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="e.g., Preparing for my final semester exams next month, loves late-night lo-fi beats..."
                className="w-full p-3.5 rounded-2xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
              />

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                disabled={!newContent.trim()}
                onClick={handleAddMemory}
                className="w-full min-h-[44px] rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-45 text-white text-sm font-semibold"
              >
                Save Memory
              </motion.button>
            </div>
          </section>

          {activeRel && (
            <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Shared Fictional Experiences</h3>
                <button
                  type="button"
                  onClick={() => onOpenChat(selectedCharacterId)}
                  className="text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                >
                  Open chat
                </button>
              </div>
              <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA]">
                Stage: {activeRel.stage} · {activeRel.depthScore}% depth
              </p>
              <ul className="space-y-2 text-xs text-[#433A5C] dark:text-[#C8C0DC]">
                {activeRel.sharedExperiences.map((exp) => (
                  <li key={exp}>— {exp}</li>
                ))}
              </ul>
              <div className="pt-3 border-t border-[#6D28D9]/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('warning');
                    clearConversation(selectedCharacterId);
                  }}
                  className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                >
                  Clear conversation history with this character
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Right: Saved Memories List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">
              Saved Memories ({visibleMemories.length})
            </h2>
            {visibleMemories.length > 0 && (
              <div>
                {confirmClearAll ? (
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('warning');
                        clearMemoriesForCharacter(
                          selectedCharacterId === 'all' ? undefined : selectedCharacterId
                        );
                        setConfirmClearAll(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="px-2 py-1 text-[#6E6488]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setConfirmClearAll(true);
                    }}
                    className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    Clear {selectedCharacterId === 'all' ? 'all memories' : 'character memories'}
                  </button>
                )}
              </div>
            )}
          </div>

          {visibleMemories.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-10 text-center space-y-2.5">
              <Brain className="w-8 h-8 mx-auto text-[#6D28D9]/45" />
              <p className="text-sm font-semibold">No memories saved here yet</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] max-w-sm mx-auto">
                As you chat with characters while Memory is enabled, meaningful facts and moments
                appear here so you can review, edit, or delete them anytime.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleMemories.map((mem) => {
                const char = allUnblockedCharacters.find((c) => c.id === mem.characterId);
                const isEditing = editingId === mem.id;
                return (
                  <motion.div
                    key={mem.id}
                    layout
                    className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {char && <CharacterAvatar character={char} size="sm" />}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {char?.name || 'AI Character'}
                          </p>
                          <p className="text-[11px] text-[#7C709B] dark:text-[#988DB5]">
                            {mem.category} · {mem.createdAt}
                            {mem.updatedAt ? ` · ${mem.updatedAt}` : ''}
                          </p>
                        </div>
                      </div>

                      {!isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(mem.id, mem.content, mem.category)}
                            aria-label="Edit memory"
                            className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-[#F3EEFC] dark:hover:bg-white/10 flex items-center justify-center text-[#5E527C] dark:text-[#B4A9CF]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('warning');
                              deleteMemory(mem.id);
                            }}
                            aria-label="Delete memory"
                            className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center text-rose-600 dark:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-2.5">
                        <textarea
                          rows={2}
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/25 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={editingCategory}
                            onChange={(e) => setEditingCategory(e.target.value as MemoryCategory)}
                            className="px-3 py-1.5 rounded-lg bg-[#F7F5FC] dark:bg-[#1F1832] text-xs"
                          >
                            {MEMORY_CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="min-h-[36px] px-3 rounded-xl text-xs text-[#6E6488] flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                            <button
                              type="button"
                              onClick={saveEdit}
                              className="min-h-[36px] px-4 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-[#2A2240] dark:text-[#EAE5F7] leading-relaxed">
                        {mem.content}
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          <div className="rounded-2xl bg-[#EDE9FE]/55 dark:bg-[#1F1736] p-4 flex items-start gap-3 text-xs text-[#4C1D95] dark:text-[#D5C9F7]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Your memories stay in your personal Sneha workspace. Disabling Memory immediately
              prevents characters from reading or recording new personal details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
