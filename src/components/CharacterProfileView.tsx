import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Brain,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  UserX,
} from 'lucide-react';
import { RELATIONSHIP_STAGES } from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterProfileViewProps {
  characterId: string;
  onBack: () => void;
  onMeetCharacter: (characterId: string) => void;
  onOpenMemory: (characterId: string) => void;
}

export function CharacterProfileView({
  characterId,
  onBack,
  onMeetCharacter,
  onOpenMemory,
}: CharacterProfileViewProps) {
  const {
    getCharacterById,
    relationships,
    memories,
    userProfile,
    toggleRomanticProgression,
    blockCharacter,
    reportCharacter,
  } = useSneha();

  const character = getCharacterById(characterId);
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  if (!character) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-3">
        <p className="text-base font-semibold">Character not found</p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-medium"
        >
          Go back
        </button>
      </div>
    );
  }

  const rel = relationships[character.id];
  const charMemories = memories.filter((m) => m.characterId === character.id);
  const currentStageIndex = rel ? RELATIONSHIP_STAGES.indexOf(rel.stage) : 0;

  const sharedInterests = character.interests.filter((i) =>
    userProfile.interests.some(
      (ui) => ui.toLowerCase().includes(i.toLowerCase()) || i.toLowerCase().includes(ui.toLowerCase())
    )
  );

  const handleReportSubmit = () => {
    if (!reportReason.trim()) return;
    triggerHaptic('warning');
    reportCharacter(character.id, reportReason.trim());
    setReportSent(true);
    setReportReason('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-12 space-y-6">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onBack();
          }}
          className="min-h-[44px] min-w-[44px] px-3 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 flex items-center gap-2 text-sm font-medium sneha-press"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onOpenMemory(character.id);
            }}
            className="min-h-[42px] px-3.5 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 text-xs font-medium flex items-center gap-1.5 sneha-press"
          >
            <Brain className="w-3.5 h-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
            <span>Memories ({charMemories.length})</span>
          </button>
        </div>
      </div>

      {/* Identity Hero Card */}
      <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <CharacterAvatar character={character} size="2xl" />
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                AI Character · Fictional persona
              </p>
              <h1 className="text-3xl font-bold tracking-tight mt-1">
                {character.name}, {character.age}
              </h1>
              <p className="text-sm text-[#5E527C] dark:text-[#B4A9CF] mt-1">
                {character.role} · {character.languages.join(' · ')}
                {character.teluguDialect ? ` · ${character.teluguDialect}` : ''}
              </p>
            </div>

            <p className="text-base text-[#2D2445] dark:text-[#EAE5F7] leading-relaxed">
              {character.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onMeetCharacter(character.id);
                }}
                className="min-h-[48px] px-7 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-[#6D28D9]/25"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{rel ? 'Continue Conversation' : 'Meet this character'}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* Opening scene */}
      <section className="rounded-3xl sneha-chat-canvas border border-[#6D28D9]/15 dark:border-white/10 p-6 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#5B21B6] dark:text-[#C4B5FD]">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              Where You Meet · {character.firstMeetingScenario.location}
            </span>
          </span>
          <span>Opening Scene</span>
        </div>
        <h2 className="text-lg font-bold">{character.firstMeetingScenario.title}</h2>
        <p className="text-sm text-[#3F3559] dark:text-[#D5CEE8] leading-relaxed">
          {character.firstMeetingScenario.description}
        </p>
        <div className="rounded-2xl bg-white/90 dark:bg-[#1B142C] p-4 text-sm text-[#14101F] dark:text-white leading-relaxed">
          "{character.firstMeetingScenario.openingLine}"
        </div>
      </section>

      {/* Two-Column Personality & Relationship Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Personality, Background, Opinions */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold">Personality & Speaking Style</h2>
              <p className="text-sm text-[#433A5C] dark:text-[#C8C0DC] leading-relaxed mt-2">
                {character.personality}
              </p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] mt-3">
                Traits: {character.personalityTraits.join(' · ')}
              </p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] mt-1">
                Style: {character.communicationStyle}
              </p>
            </div>

            <div className="pt-4 border-t border-[#6D28D9]/10 dark:border-white/10">
              <h3 className="text-base font-bold">Fictional Background</h3>
              <p className="text-sm text-[#433A5C] dark:text-[#C8C0DC] leading-relaxed mt-2">
                {character.background}
              </p>
            </div>

            <div className="pt-4 border-t border-[#6D28D9]/10 dark:border-white/10">
              <h3 className="text-base font-bold">Interests & Personal Goals</h3>
              <p className="text-xs text-[#5E527C] dark:text-[#B4A9CF] mt-2">
                Hobbies: {character.hobbies.join(' · ')}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-[#433A5C] dark:text-[#C8C0DC]">
                {character.personalGoals.map((goal) => (
                  <li key={goal} className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#6D28D9] dark:text-[#A78BFA] mt-1 shrink-0" />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#6D28D9]/10 dark:border-white/10">
              <h3 className="text-base font-bold">Independent Opinions</h3>
              <ul className="mt-2 space-y-2 text-sm text-[#433A5C] dark:text-[#C8C0DC]">
                {character.opinions.map((op) => (
                  <li key={op} className="leading-relaxed">
                    — {op}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Right: Relationship Progression & Safety */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold">Relationship Journey</h2>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8] mt-1">
                Grows at its own pace through your conversations.
              </p>
            </div>

            <div className="space-y-2.5">
              {RELATIONSHIP_STAGES.map((stage, idx) => {
                const reached = rel ? idx <= currentStageIndex : idx === 0;
                const isCurrent = rel ? rel.stage === stage : idx === 0;
                return (
                  <div
                    key={stage}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-colors ${
                      isCurrent
                        ? 'bg-[#EDE9FE] dark:bg-[#2C1E54] text-[#4C1D95] dark:text-white font-semibold'
                        : reached
                          ? 'text-[#3F3559] dark:text-[#D5CEE8]'
                          : 'text-[#9B91B6] dark:text-[#665C82]'
                    }`}
                  >
                    <span>
                      {idx + 1}. {stage}
                    </span>
                    <span>{isCurrent ? 'Current' : reached ? 'Reached' : 'Upcoming'}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#6D28D9]/10 dark:border-white/10 space-y-2">
              <p className="text-xs font-semibold">Compatibility & Shared Interests</p>
              <p className="text-xs text-[#5E527C] dark:text-[#B4A9CF]">
                {sharedInterests.length > 0
                  ? `You both enjoy ${sharedInterests.join(', ')}.`
                  : `Great opportunity to explore ${character.interests.slice(0, 3).join(', ')} together.`}
              </p>
            </div>

            {rel && rel.milestones.length > 0 && (
              <div className="pt-3 border-t border-[#6D28D9]/10 dark:border-white/10 space-y-2">
                <p className="text-xs font-semibold">Conversation Milestones</p>
                <ul className="space-y-1.5 text-xs text-[#5E527C] dark:text-[#B4A9CF]">
                  {rel.milestones.slice(0, 4).map((ms) => (
                    <li key={ms.id} className="flex items-center justify-between gap-2">
                      <span className="truncate">{ms.title}</span>
                      <span className="shrink-0 text-[11px] opacity-75">{ms.date}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {character.isRomanticCategory && (
              <div className="pt-3 border-t border-[#6D28D9]/10 dark:border-white/10 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
                    <span>Optional Adult Romantic Mode (18+)</span>
                  </p>
                  <p className="text-[11px] text-[#6E6488] dark:text-[#9E94B8] mt-0.5">
                    {userProfile.isAdultConfirmed
                      ? 'Keep platonic or allow gradual respectful romance.'
                      : 'Enable 18+ confirmation in Settings to unlock.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!userProfile.isAdultConfirmed || !rel}
                  role="switch"
                  aria-checked={Boolean(rel?.romanticEnabled)}
                  onClick={() => {
                    triggerHaptic('selection');
                    toggleRomanticProgression(character.id);
                  }}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 disabled:opacity-40 ${
                    rel?.romanticEnabled ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      rel?.romanticEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}
          </section>

          {/* Safety Controls */}
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 space-y-3">
            <p className="text-xs font-semibold flex items-center gap-1.5 text-[#5E527C] dark:text-[#B4A9CF]">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Safety & Boundaries</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setShowReportBox((v) => !v);
                }}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] text-xs font-medium flex items-center justify-center gap-1.5 sneha-press"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('warning');
                  blockCharacter(character.id);
                  onBack();
                }}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center justify-center gap-1.5 sneha-press"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Block Character</span>
              </button>
            </div>

            {showReportBox && (
              <div className="pt-2 space-y-2">
                {reportSent ? (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    Thanks — we've logged your note.
                  </p>
                ) : (
                  <>
                    <textarea
                      rows={2}
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Describe what felt uncomfortable or inappropriate..."
                      className="w-full p-3 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/15 dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                    />
                    <button
                      type="button"
                      onClick={handleReportSubmit}
                      className="min-h-[38px] px-4 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold"
                    >
                      Submit Report
                    </button>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
