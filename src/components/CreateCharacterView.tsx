import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Eye, Sparkles, Upload } from 'lucide-react';
import { INTEREST_OPTIONS } from '../data/characters';
import {
  ALL_CATEGORIES,
  ALL_LANGUAGES,
  type Character,
  type CharacterCategory,
  type FirstMeetingScenario,
  type LanguageOption,
  type TeluguDialect,
} from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { resizeImageFile } from '../utils/imageResize';
import { CharacterAvatar } from './CharacterAvatar';

interface CreateCharacterViewProps {
  onBack: () => void;
  onCreated: (characterId: string) => void;
}

const ACCENT_PRESETS = ['#6D28D9', '#4C1D95', '#7C3AED', '#5B21B6', '#6B21A8', '#3B0764'];
const SCENARIO_SETTINGS: FirstMeetingScenario['setting'][] = [
  'College',
  'Cafe',
  'Workplace',
  'Bookstore',
  'Studio',
  'Courtyard',
  'Custom',
];

export function CreateCharacterView({ onBack, onCreated }: CreateCharacterViewProps) {
  const { addCustomCharacter, userProfile } = useSneha();
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  const [name, setName] = useState('');
  const [age, setAge] = useState(24);
  const [role, setRole] = useState('AI Friend');
  const [category, setCategory] = useState<CharacterCategory>('Friends');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [avatarAccent, setAvatarAccent] = useState('#6D28D9');
  const [tagline, setTagline] = useState('');
  const [personality, setPersonality] = useState('');
  const [background, setBackground] = useState('');
  const [interests, setInterests] = useState<string[]>(['Music', 'Cinema']);
  const [languages, setLanguages] = useState<LanguageOption[]>([
    userProfile.preferredLanguage,
    'English',
  ]);
  const [teluguDialect, setTeluguDialect] = useState<TeluguDialect>(userProfile.teluguDialect);
  const [speakingStyle, setSpeakingStyle] = useState('Natural, friendly, witty with honest opinions');
  const [behaviorPref, setBehaviorPref] = useState('Balanced listener who shares independent views');
  const [scenarioSetting, setScenarioSetting] = useState<FirstMeetingScenario['setting']>('Cafe');
  const [scenarioLocation, setScenarioLocation] = useState('Corner Window Table · Artisan Cafe');
  const [scenarioTitle, setScenarioTitle] = useState('An Unexpected Conversation');
  const [scenarioDescription, setScenarioDescription] = useState(
    'Fictional AI Roleplay: You both reach for the same table near the rainy window and strike up an easy conversation.'
  );
  const [openingLine, setOpeningLine] = useState(
    'Hey! Looks like we both had the exact same idea escaping the rush. Mind if I share the window view?'
  );
  const [validationError, setValidationError] = useState('');

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await resizeImageFile(file, 320, 0.78);
      setAvatarUrl(compressed);
      triggerHaptic('success');
    } catch {
      triggerHaptic('warning');
    }
  };

  const toggleLanguage = (lang: LanguageOption) => {
    triggerHaptic('selection');
    if (languages.includes(lang)) {
      if (languages.length > 1) setLanguages(languages.filter((l) => l !== lang));
    } else {
      setLanguages([...languages, lang]);
    }
  };

  const toggleInterest = (item: string) => {
    triggerHaptic('selection');
    if (interests.includes(item)) {
      setInterests(interests.filter((i) => i !== item));
    } else {
      setInterests([...interests, item]);
    }
  };

  const buildCharacter = (): Character => {
    const cleanName = name.trim() || 'Aarav';
    const initials = cleanName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return {
      id: `custom-${Date.now()}`,
      name: cleanName,
      age: Math.max(18, Math.min(80, Number(age) || 24)),
      role: role.trim() || `AI ${category}`,
      category,
      relationshipTypes: [role.trim() || 'AI Friend'],
      avatarUrl,
      avatarAccent,
      initials: initials || 'AI',
      tagline:
        tagline.trim() ||
        'A custom fictional AI personality crafted inside your Sneha world.',
      personality:
        personality.trim() ||
        'Warm, thoughtful, curious, and honest with a distinct point of view.',
      personalityTraits: ['Custom', 'Authentic', 'Thoughtful'],
      background:
        background.trim() ||
        'A custom fictional personality created by you for engaging everyday conversations.',
      hobbies: interests.length > 0 ? interests : ['Music', 'Stories'],
      interests: interests.length > 0 ? interests : ['Music', 'Stories'],
      communicationStyle: `${speakingStyle.trim()}. ${behaviorPref.trim()}`,
      opinions: [
        'Good conversations happen when people listen genuinely instead of repeating scripts.',
        'Everyone grows faster when friends are honest and encouraging.',
      ],
      personalGoals: ['Share great stories and build a memorable fictional friendship'],
      languages,
      teluguDialect: languages.includes('Telugu') ? teluguDialect : undefined,
      isRomanticCategory: category === 'Girlfriend / Boyfriend',
      firstMeetingScenario: {
        setting: scenarioSetting,
        location: scenarioLocation.trim() || 'Quiet Corner Cafe',
        title: scenarioTitle.trim() || 'First Meeting',
        description: scenarioDescription.trim(),
        openingLine: openingLine.trim(),
      },
      sampleStarters: [
        'Hey! Nice meeting you here',
        languages.includes('Telugu') ? 'Em chesthunnav?' : 'How has your week been?',
        'Tell me something interesting about yourself',
      ],
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
  };

  const handleSave = () => {
    if (!name.trim()) {
      triggerHaptic('warning');
      setValidationError('Please give your AI character a name.');
      setMode('edit');
      return;
    }
    if (category === 'Girlfriend / Boyfriend' && age < 18) {
      triggerHaptic('warning');
      setValidationError('Romantic category characters must be 18 or older.');
      setMode('edit');
      return;
    }
    setValidationError('');
    const created = buildCharacter();
    triggerHaptic('success');
    addCustomCharacter(created);
    onCreated(created.id);
  };

  const previewChar = buildCharacter();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-12 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onBack();
          }}
          className="min-h-[42px] px-3.5 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 text-sm font-medium flex items-center gap-2 sneha-press"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {/* Edit / Preview Segmented Switch */}
        <div className="flex items-center p-1 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setMode('edit');
            }}
            className={`min-h-[36px] px-4 rounded-xl text-xs font-semibold transition-colors ${
              mode === 'edit'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#5E527C] dark:text-[#B4A9CF]'
            }`}
          >
            Design
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setMode('preview');
            }}
            className={`min-h-[36px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              mode === 'preview'
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#5E527C] dark:text-[#B4A9CF]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
          Sneha Studio · Fictional AI Character Creator
        </p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">Create Your Own AI Character</h1>
      </div>

      {validationError && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-200">
          {validationError}
        </div>
      )}

      {mode === 'preview' ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/12 dark:border-white/10 p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <CharacterAvatar character={previewChar} size="2xl" />
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                Fictional AI Character · {previewChar.category}
              </p>
              <h2 className="text-2xl font-bold">
                {previewChar.name}, {previewChar.age}
              </h2>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                {previewChar.role} · {previewChar.languages.join(' · ')}
                {previewChar.teluguDialect ? ` (${previewChar.teluguDialect})` : ''}
              </p>
              <p className="text-sm text-[#3F3559] dark:text-[#D5CEE8] pt-1">
                {previewChar.tagline}
              </p>
            </div>
          </div>

          <div className="rounded-2xl sneha-chat-canvas p-5 space-y-2 border border-[#6D28D9]/12 dark:border-white/10">
            <p className="text-xs font-semibold text-[#5B21B6] dark:text-[#C4B5FD]">
              {previewChar.firstMeetingScenario.title} · {previewChar.firstMeetingScenario.location}
            </p>
            <p className="text-xs text-[#433A5C] dark:text-[#D5CEE8]">
              {previewChar.firstMeetingScenario.description}
            </p>
            <div className="rounded-xl bg-white/95 dark:bg-[#1D1530] p-3.5 text-sm">
              "{previewChar.firstMeetingScenario.openingLine}"
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-[#6E6488] dark:text-[#9E94B8]">Personality</p>
              <p className="mt-1 text-[#2A2240] dark:text-[#EAE5F7]">{previewChar.personality}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#6E6488] dark:text-[#9E94B8]">Background</p>
              <p className="mt-1 text-[#2A2240] dark:text-[#EAE5F7]">{previewChar.background}</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className="min-h-[44px] px-5 rounded-2xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-sm font-semibold"
            >
              Keep Editing
            </button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={handleSave}
              className="min-h-[44px] px-7 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-[#6D28D9]/25"
            >
              <Check className="w-4 h-4" />
              <span>Save & Meet Character</span>
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Identity & Avatar */}
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-5">
            <h2 className="text-base font-bold">1. Identity & Portrait</h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <CharacterAvatar character={previewChar} size="xl" />
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold cursor-pointer flex items-center gap-2 sneha-press">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Portrait</span>
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl(undefined)}
                      className="text-xs text-[#6E6488] hover:underline"
                    >
                      Use monogram
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6E6488] dark:text-[#9E94B8]">Monogram tone:</span>
                  {ACCENT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setAvatarAccent(hex);
                      }}
                      aria-label={`Select accent ${hex}`}
                      className={`w-6 h-6 rounded-full transition-transform ${
                        avatarAccent === hex ? 'scale-115 ring-2 ring-offset-2 ring-[#6D28D9]' : ''
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Character Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Siddharth Menon or Priya Rao"
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Fictional Age (18+)
                </label>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CharacterCategory)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Character Type / Role
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., AI Best Friend, AI Elder Sister, AI Mentor"
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                One-line Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g., Midnight coffee conversations, indie cinema, and sharp honest banter."
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
              />
            </div>
          </section>

          {/* Personality, Languages & Style */}
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-5">
            <h2 className="text-base font-bold">2. Personality, Language & Speaking Style</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Personality Description
                </label>
                <textarea
                  rows={3}
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value)}
                  placeholder="Warm, playful, gently sarcastic, deeply loyal..."
                  className="w-full p-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Fictional Background Story
                </label>
                <textarea
                  rows={3}
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  placeholder="Where did they grow up? What are they building or studying?"
                  className="w-full p-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                Languages
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_LANGUAGES.map((l) => {
                  const active = languages.includes(l);
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => toggleLanguage(l)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                          : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#493F63] dark:text-[#C5BCD9]'
                      }`}
                    >
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>

            {languages.includes('Telugu') && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Telugu Dialect Style
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Telangana Telugu', 'Andhra Telugu', 'Neutral Telugu'] as TeluguDialect[]).map(
                    (d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          triggerHaptic('selection');
                          setTeluguDialect(d);
                        }}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border ${
                          teluguDialect === d
                            ? 'bg-[#EDE9FE] dark:bg-[#2C1E54] border-[#6D28D9] text-[#4C1D95] dark:text-white'
                            : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#5E527C] dark:text-[#B4A9CF]'
                        }`}
                      >
                        {d}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Speaking Style
                </label>
                <input
                  type="text"
                  value={speakingStyle}
                  onChange={(e) => setSpeakingStyle(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                  Behavior Preferences
                </label>
                <input
                  type="text"
                  value={behaviorPref}
                  onChange={(e) => setBehaviorPref(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                Interests
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`min-h-[34px] px-3 rounded-xl text-xs font-medium border ${
                        active
                          ? 'bg-[#EDE9FE] dark:bg-[#2C1E54] border-[#6D28D9] text-[#4C1D95] dark:text-white'
                          : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#5E527C] dark:text-[#B4A9CF]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* First Meeting Scenario */}
          <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-4">
            <h2 className="text-base font-bold">3. First Meeting Scenario (Fictional Roleplay)</h2>

            <div className="flex flex-wrap gap-2">
              {SCENARIO_SETTINGS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setScenarioSetting(s);
                  }}
                  className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold border ${
                    scenarioSetting === s
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                      : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#5E527C] dark:text-[#B4A9CF]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                value={scenarioTitle}
                onChange={(e) => setScenarioTitle(e.target.value)}
                placeholder="Scenario title"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
              />
              <input
                type="text"
                value={scenarioLocation}
                onChange={(e) => setScenarioLocation(e.target.value)}
                placeholder="Setting location"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
              />
            </div>

            <textarea
              rows={2}
              value={scenarioDescription}
              onChange={(e) => setScenarioDescription(e.target.value)}
              placeholder="Describe how you meet for the first time..."
              className="w-full p-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
            />

            <textarea
              rows={2}
              value={openingLine}
              onChange={(e) => setOpeningLine(e.target.value)}
              placeholder="Character's natural first line..."
              className="w-full p-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
            />
          </section>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setMode('preview');
              }}
              className="min-h-[48px] px-6 rounded-2xl bg-white dark:bg-[#161124] border border-[#6D28D9]/15 dark:border-white/10 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4" />
              <span>Preview Character</span>
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={handleSave}
              className="min-h-[48px] px-7 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md shadow-[#6D28D9]/25"
            >
              <Sparkles className="w-4 h-4" />
              <span>Save & Meet Character</span>
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
