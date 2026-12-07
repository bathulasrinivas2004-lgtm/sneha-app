import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Globe, ShieldCheck, Upload, User } from 'lucide-react';
import { BUILTIN_CHARACTERS, INTEREST_OPTIONS, RELATIONSHIP_PREF_OPTIONS } from '../data/characters';
import { ALL_LANGUAGES, type LanguageOption, type TeluguDialect } from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { resizeImageFile } from '../utils/imageResize';
import { CharacterAvatar } from './CharacterAvatar';

const TELUGU_DIALECTS: { id: TeluguDialect; label: string; sample: string }[] = [
  { id: 'Telangana Telugu', label: 'Telangana Telugu', sample: '"Em chesthunnav ra? Chai ki podama?"' },
  { id: 'Andhra Telugu', label: 'Andhra Telugu', sample: '"Ela unnaru? Ivala day baga jariginda?"' },
  { id: 'Neutral Telugu', label: 'Neutral Conversational', sample: '"Hey, em visheshalu? Tell me everything."' },
];

export function OnboardingFlow() {
  const { userProfile, updateUserProfile } = useSneha();
  const [step, setStep] = useState<number>(0);
  const [name, setName] = useState(userProfile.name);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(userProfile.avatarUrl);
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageOption>(userProfile.preferredLanguage);
  const [teluguDialect, setTeluguDialect] = useState<TeluguDialect>(userProfile.teluguDialect);
  const [interests, setInterests] = useState<string[]>(userProfile.interests);
  const [relationshipPreferences, setRelationshipPreferences] = useState<string[]>(
    userProfile.relationshipPreferences
  );
  const [isAdultConfirmed, setIsAdultConfirmed] = useState<boolean>(userProfile.isAdultConfirmed);
  const [acceptedDisclosure, setAcceptedDisclosure] = useState<boolean>(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    triggerHaptic('selection');
    if (list.includes(value)) {
      setter(list.filter((i) => i !== value));
    } else {
      setter([...list, value]);
    }
  };

  const finishOnboarding = () => {
    triggerHaptic('success');
    updateUserProfile({
      name: name.trim() || 'Friend',
      avatarUrl,
      preferredLanguage,
      teluguDialect,
      interests: interests.length > 0 ? interests : ['Music', 'Cinema'],
      relationshipPreferences:
        relationshipPreferences.length > 0 ? relationshipPreferences : ['AI Friends & Best Friends'],
      isAdultConfirmed,
      onboardingCompleted: true,
    });
  };

  const quickEnter = () => {
    triggerHaptic('medium');
    updateUserProfile({ onboardingCompleted: true });
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F5FC] dark:bg-[#0B0813] text-[#14101F] dark:text-[#F4F1FA] flex flex-col">
      {/* Compact top navigation bar */}
      <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-center font-bold text-base shadow-sm shadow-[#6D28D9]/25">
            S
          </div>
          <span className="text-lg font-bold tracking-tight whitespace-nowrap">Sneha</span>
        </div>
        {step > 0 ? (
          <div className="flex items-center gap-2 text-xs font-medium text-[#5B4F78] dark:text-[#A99EC7] tabular-nums">
            <span>Step {step} of 3</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={quickEnter}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-[#6D28D9] dark:text-[#C4B5FD] hover:bg-[#EDE9FE]/70 dark:hover:bg-white/5 rounded-full transition-colors whitespace-nowrap sneha-press"
          >
            Enter Sneha
          </button>
        )}
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-4 sm:py-8 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.section
              key="welcome"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <div className="lg:col-span-6 space-y-6">
                <p className="text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                  AI Social World · Multilingual Conversations
                </p>
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#14101F] dark:text-white">
                  Meet people. Build connections. Create your own world.
                </h1>
                <p className="text-base sm:text-lg text-[#554B6E] dark:text-[#B4ABC9] leading-relaxed max-w-xl">
                  Meet distinct AI personalities through lifelike first encounters — in Telangana
                  Telugu, Andhra Telugu, English, Hindi, Tamil, and more. Conversations feel
                  unhurried, personal, and always under your control.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      setStep(1);
                    }}
                    className="min-h-[50px] px-7 py-3 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-base shadow-lg shadow-[#6D28D9]/25 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <span>Personalize Your World</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={quickEnter}
                    className="min-h-[50px] px-6 py-3 rounded-2xl bg-white dark:bg-[#181228] border border-[#6D28D9]/15 dark:border-white/10 text-[#14101F] dark:text-[#F4F1FA] font-medium text-base hover:bg-[#F1ECFA] dark:hover:bg-[#221A38] transition-colors whitespace-nowrap"
                  >
                    Jump Straight In
                  </motion.button>
                </div>

                <p className="text-xs text-[#6E6488] dark:text-[#8E84A8] leading-relaxed">
                  Everyone you meet in Sneha is an AI character, not a real person. You can edit or
                  clear memories whenever you like.
                </p>
              </div>

              {/* Editorial Portrait Showcase inspired by Apple clean rounded geometry */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-5">
                  <div className="grid grid-cols-3 gap-3">
                    {BUILTIN_CHARACTERS.slice(0, 6).map((char) => (
                      <div
                        key={char.id}
                        className="group rounded-2xl bg-[#F7F5FC] dark:bg-[#1F1832] p-2.5 text-center transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div className="mx-auto w-full aspect-square rounded-xl overflow-hidden bg-[#EDE9FE] dark:bg-[#2A2044] mb-2">
                          <img
                            src={char.avatarUrl}
                            alt={`Portrait of ${char.name}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs font-semibold truncate text-[#14101F] dark:text-white">
                          {char.name.split(' ')[0]}
                        </p>
                        <p className="text-[11px] text-[#6E6488] dark:text-[#9E94B8] truncate">
                          {char.firstMeetingScenario.setting}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl sneha-chat-canvas p-4 space-y-2.5 border border-[#6D28D9]/10 dark:border-white/10">
                    <div className="flex items-center justify-between text-xs text-[#5E527C] dark:text-[#B4A9CF]">
                      <span className="font-medium">Arjun Reddy · AI Character</span>
                      <span>Campus Canteen</span>
                    </div>
                    <div className="flex justify-end">
                      <div className="px-4 py-2.5 rounded-2xl rounded-br-md bg-[#4C1D95] text-white text-sm max-w-[80%] shadow-xs">
                        Em chesthunnav?
                      </div>
                    </div>
                    <div className="flex justify-start">
                      <div className="px-4 py-2.5 rounded-2xl rounded-bl-md bg-white/95 dark:bg-[#231B38] text-[#14101F] dark:text-[#F4F1FA] text-sm max-w-[85%] shadow-xs">
                        Em ledu ra, just music vintunna. Nuvvu cheppu, ivala ela gadichindi? 😂
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {step === 1 && (
            <motion.section
              key="language"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                  <Globe className="w-4 h-4" />
                  <span>Language & Regional Style</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold">How do you like to talk?</h2>
                <p className="text-sm text-[#5E527C] dark:text-[#A99EC7]">
                  Choose your primary conversation language. Characters naturally understand regional
                  slang and mixed English too.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {ALL_LANGUAGES.map((lang) => {
                  const active = preferredLanguage === lang;
                  return (
                    <motion.button
                      key={lang}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setPreferredLanguage(lang);
                      }}
                      className={`min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors border whitespace-nowrap ${
                        active
                          ? 'bg-[#6D28D9] text-white border-[#6D28D9] shadow-sm shadow-[#6D28D9]/25'
                          : 'bg-[#F7F5FC] dark:bg-[#1F1832] text-[#14101F] dark:text-[#EAE5F7] border-transparent hover:border-[#6D28D9]/25'
                      }`}
                    >
                      {lang}
                    </motion.button>
                  );
                })}
              </div>

              {preferredLanguage === 'Telugu' && (
                <div className="space-y-3 pt-2 border-t border-[#6D28D9]/10 dark:border-white/10">
                  <p className="text-sm font-semibold">Telugu Conversational Style</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {TELUGU_DIALECTS.map((d) => {
                      const active = teluguDialect === d.id;
                      return (
                        <motion.button
                          key={d.id}
                          whileTap={{ scale: 0.97 }}
                          type="button"
                          onClick={() => {
                            triggerHaptic('selection');
                            setTeluguDialect(d.id);
                          }}
                          className={`p-3.5 rounded-2xl text-left transition-colors border ${
                            active
                              ? 'bg-[#EDE9FE] dark:bg-[#2E1E59] border-[#6D28D9] text-[#3B0764] dark:text-white'
                              : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent hover:border-[#6D28D9]/25'
                          }`}
                        >
                          <p className="text-sm font-semibold">{d.label}</p>
                          <p className="text-xs text-[#5E527C] dark:text-[#B4A9CF] mt-1 leading-relaxed">
                            {d.sample}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setStep(0);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#5E527C] dark:text-[#B4A9CF] hover:bg-[#F1ECFA] dark:hover:bg-white/5 flex items-center gap-1.5 sneha-press"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    triggerHaptic('medium');
                    setStep(2);
                  }}
                  className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center gap-2 shadow-sm shadow-[#6D28D9]/25"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.section>
          )}

          {step === 2 && (
            <motion.section
              key="profile"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                  <User className="w-4 h-4" />
                  <span>Your Profile & Interests</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold">Introduce yourself</h2>
                <p className="text-sm text-[#5E527C] dark:text-[#A99EC7]">
                  Characters use your name and interests to start natural, relevant conversations.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Your profile"
                      className="w-16 h-16 rounded-full object-cover ring-2 ring-[#6D28D9]/25"
                    />
                  ) : (
                    <CharacterAvatar
                      character={{
                        name: name || 'You',
                        initials: (name.trim().slice(0, 2) || 'YO').toUpperCase(),
                        avatarAccent: '#6D28D9',
                      }}
                      size="lg"
                    />
                  )}
                </div>
                <div className="flex-1 w-full space-y-2">
                  <label className="block text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="What should characters call you?"
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/15 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                  />
                </div>
                <label className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/15 dark:border-white/10 text-xs font-medium cursor-pointer flex items-center gap-2 hover:bg-[#EDE9FE] dark:hover:bg-[#2A2044] transition-colors shrink-0 sm:self-end sneha-press">
                  <Upload className="w-3.5 h-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
                  <span>Photo (Optional)</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-semibold">Pick your interests</p>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const active = interests.includes(item);
                    return (
                      <motion.button
                        key={item}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => toggleItem(interests, item, setInterests)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors border whitespace-nowrap ${
                          active
                            ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                            : 'bg-[#F7F5FC] dark:bg-[#1F1832] text-[#3B3252] dark:text-[#D5CEE8] border-transparent hover:border-[#6D28D9]/25'
                        }`}
                      >
                        {item}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-semibold">Who would you like to meet?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {RELATIONSHIP_PREF_OPTIONS.map((pref) => {
                    const active = relationshipPreferences.includes(pref);
                    return (
                      <motion.button
                        key={pref}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() =>
                          toggleItem(relationshipPreferences, pref, setRelationshipPreferences)
                        }
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between border transition-colors ${
                          active
                            ? 'bg-[#EDE9FE] dark:bg-[#2D1F52] border-[#6D28D9] text-[#3B0764] dark:text-white'
                            : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#493F63] dark:text-[#C5BCD9]'
                        }`}
                      >
                        <span>{pref}</span>
                        {active && <Check className="w-4 h-4 text-[#6D28D9] dark:text-[#C4B5FD] shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setStep(1);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#5E527C] dark:text-[#B4A9CF] hover:bg-[#F1ECFA] dark:hover:bg-white/5 flex items-center gap-1.5 sneha-press"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    triggerHaptic('medium');
                    setStep(3);
                  }}
                  className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold flex items-center gap-2 shadow-sm shadow-[#6D28D9]/25"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.section>
          )}

          {step === 3 && (
            <motion.section
              key="privacy"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Transparency, Privacy & Safety</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold">Built on clarity and respect</h2>
                <p className="text-sm text-[#5E527C] dark:text-[#A99EC7]">
                  Before entering Sneha, review how AI personalities and memory work.
                </p>
              </div>

              <div className="space-y-4 divide-y divide-[#6D28D9]/10 dark:divide-white/10">
                <div className="pt-1">
                  <p className="text-sm font-semibold">Fictional AI Personalities</p>
                  <p className="text-xs text-[#5E527C] dark:text-[#A99EC7] mt-1 leading-relaxed">
                    Every character in Sneha is generated by AI, not a real person. First-meeting
                    scenes are fictional roleplay designed for engaging storytelling and genuine
                    conversation.
                  </p>
                </div>
                <div className="pt-4">
                  <p className="text-sm font-semibold">Memory Under Your Control</p>
                  <p className="text-xs text-[#5E527C] dark:text-[#A99EC7] mt-1 leading-relaxed">
                    Characters remember shared context only when Memory is enabled. You can view,
                    edit, delete, or disable memories and export your data at any time.
                  </p>
                </div>
                <div className="pt-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">Confirm 18+ for Optional Adult Categories</p>
                    <p className="text-xs text-[#5E527C] dark:text-[#A99EC7] mt-0.5">
                      Romantic progression is optional, adult-only, and never forced.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isAdultConfirmed}
                    onClick={() => {
                      triggerHaptic('selection');
                      setIsAdultConfirmed((v) => !v);
                    }}
                    className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
                      isAdultConfirmed ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
                    }`}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                        isAdultConfirmed ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#F7F5FC] dark:bg-[#1F1832] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedDisclosure}
                  onChange={(e) => {
                    triggerHaptic('selection');
                    setAcceptedDisclosure(e.target.checked);
                  }}
                  className="mt-0.5 w-4 h-4 accent-[#6D28D9]"
                />
                <span className="text-xs text-[#3F3559] dark:text-[#D5CEE8] leading-relaxed">
                  I understand every character in Sneha is an AI personality, not a real person.
                </span>
              </label>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setStep(2);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#5E527C] dark:text-[#B4A9CF] hover:bg-[#F1ECFA] dark:hover:bg-white/5 flex items-center gap-1.5 sneha-press"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  disabled={!acceptedDisclosure}
                  type="button"
                  onClick={finishOnboarding}
                  className="min-h-[48px] px-7 py-2.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-45 text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-[#6D28D9]/25"
                >
                  <span>Enter Sneha</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
