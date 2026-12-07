import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  Brain,
  Check,
  Download,
  HelpCircle,
  Moon,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { ALL_LANGUAGES, type LanguageOption, type TeluguDialect } from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { resizeImageFile } from '../utils/imageResize';
import { CharacterAvatar } from './CharacterAvatar';
import { PWAInstallButton } from './PWAInstallButton';

export function SettingsView() {
  const {
    userProfile,
    updateUserProfile,
    settings,
    updateSettings,
    blockedIds,
    unblockCharacter,
    getCharacterById,
    geminiConfigured,
    exportAllData,
    resetAccount,
  } = useSneha();

  const [nameDraft, setNameDraft] = useState(userProfile.name);
  const [bioDraft, setBioDraft] = useState(userProfile.bio);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveProfile = () => {
    triggerHaptic('success');
    updateUserProfile({
      name: nameDraft.trim() || 'Friend',
      bio: bioDraft.trim(),
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await resizeImageFile(file, 320, 0.78);
      updateUserProfile({ avatarUrl: compressed });
      triggerHaptic('success');
    } catch {
      triggerHaptic('warning');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-12 space-y-6">
      <div>
        <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
          Sneha Account · Personalization & Privacy
        </p>
        <h1 className="text-3xl font-bold tracking-tight mt-1">Profile & Settings</h1>
      </div>

      {/* Install App (PWA) Card */}
      <PWAInstallButton variant="card" />

      {/* User Profile Card */}
      <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {userProfile.avatarUrl ? (
              <img
                src={userProfile.avatarUrl}
                alt={userProfile.name}
                className="w-16 h-16 rounded-full object-cover ring-2 ring-[#6D28D9]/25"
              />
            ) : (
              <CharacterAvatar
                character={{
                  name: userProfile.name,
                  initials: userProfile.name.slice(0, 2).toUpperCase() || 'SN',
                  avatarAccent: '#6D28D9',
                }}
                size="lg"
              />
            )}
            <div>
              <h2 className="text-lg font-bold">{userProfile.name}</h2>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                {userProfile.preferredLanguage}
                {userProfile.preferredLanguage === 'Telugu' ? ` · ${userProfile.teluguDialect}` : ''}
              </p>
            </div>
          </div>

          <label className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold cursor-pointer flex items-center gap-2 self-start sm:self-auto sneha-press">
            <Upload className="w-3.5 h-3.5" />
            <span>Change Photo</span>
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
              Display Name
            </label>
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
              Preferred Language
            </label>
            <select
              value={userProfile.preferredLanguage}
              onChange={(e) => {
                triggerHaptic('selection');
                updateUserProfile({ preferredLanguage: e.target.value as LanguageOption });
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm"
            >
              {ALL_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {userProfile.preferredLanguage === 'Telugu' && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">
              Telugu Conversational Style
            </label>
            <div className="flex flex-wrap gap-2">
              {(['Telangana Telugu', 'Andhra Telugu', 'Neutral Telugu'] as TeluguDialect[]).map(
                (dialect) => (
                  <button
                    key={dialect}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      updateUserProfile({ teluguDialect: dialect });
                    }}
                    className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
                      userProfile.teluguDialect === dialect
                        ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                        : 'bg-[#F7F5FC] dark:bg-[#1F1832] border-transparent text-[#5E527C] dark:text-[#B4A9CF]'
                    }`}
                  >
                    {dialect}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#5E527C] dark:text-[#A99EC7]">Short Bio</label>
          <textarea
            rows={2}
            value={bioDraft}
            onChange={(e) => setBioDraft(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832] border border-[#6D28D9]/12 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
          />
        </div>

        <div className="flex items-center justify-between">
          {savedToast ? (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>Profile updated</span>
            </span>
          ) : (
            <span />
          )}
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleSaveProfile}
            className="min-h-[42px] px-5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
          >
            Save Profile
          </motion.button>
        </div>
      </section>

      {/* Appearance & Tactile Feel */}
      <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 divide-y divide-[#6D28D9]/10 dark:divide-white/10">
        <div className="pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {settings.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#A78BFA]" />
            ) : (
              <Sun className="w-4 h-4 text-[#6D28D9]" />
            )}
            <div>
              <p className="text-sm font-semibold">Appearance</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Switch between Whisper Lavender Light and Deep Plum Dark
              </p>
            </div>
          </div>
          <div className="flex items-center p-1 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38]">
            {(['light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  updateSettings({ theme: mode });
                }}
                className={`min-h-[34px] px-3.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  settings.theme === mode
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#5E527C] dark:text-[#B4A9CF]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Smartphone className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
            <div>
              <p className="text-sm font-semibold">Tactile Haptic Vibrations</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Subtle vibration taps on navigation, clicks, and sent messages
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.hapticsEnabled}
            onClick={() => {
              updateSettings({ hapticsEnabled: !settings.hapticsEnabled });
              triggerHaptic('medium');
            }}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
              settings.hapticsEnabled ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                settings.hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
            <div>
              <p className="text-sm font-semibold">Crisp Click & Message Sounds</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Subtle tap and message bubble cues
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => triggerHaptic('success')}
              className="min-h-[34px] px-3 rounded-lg bg-[#F4F0FC] dark:bg-[#231B38] text-[11px] font-semibold text-[#4C1D95] dark:text-[#DDD6FE] sneha-press"
            >
              Test Feel
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() => {
                updateSettings({ soundEnabled: !settings.soundEnabled });
                triggerHaptic('selection');
              }}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
                settings.soundEnabled ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
            <div>
              <p className="text-sm font-semibold">Conversation Notifications</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Daily conversation starters and milestone alerts
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            onClick={() => {
              triggerHaptic('selection');
              updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
            }}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
              settings.notificationsEnabled ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* AI Memory, Privacy & Safety */}
      <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 divide-y divide-[#6D28D9]/10 dark:divide-white/10">
        <div className="pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Brain className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
            <div>
              <p className="text-sm font-semibold">AI Memory Recording</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Allow characters to remember shared stories across chats
              </p>
            </div>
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

        <div className="py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
            <div>
              <p className="text-sm font-semibold">18+ Adult Categories Confirmation</p>
              <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
                Controls optional adult-only romantic progression on eligible characters
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={userProfile.isAdultConfirmed}
            onClick={() => {
              triggerHaptic('selection');
              updateUserProfile({ isAdultConfirmed: !userProfile.isAdultConfirmed });
            }}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 ${
              userProfile.isAdultConfirmed ? 'bg-[#6D28D9]' : 'bg-[#D6CEE8] dark:bg-[#32294A]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                userProfile.isAdultConfirmed ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Offline Demo Replies</p>
            <p className="text-xs text-[#6E6488] dark:text-[#9E94B8]">
              {geminiConfigured
                ? 'Live AI replies are active. Turn on to switch to local offline previews.'
                : 'Server AI key is not set; using clearly labeled local demo replies.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.demoModeOverride || !geminiConfigured}
            disabled={!geminiConfigured}
            onClick={() => {
              triggerHaptic('selection');
              updateSettings({ demoModeOverride: !settings.demoModeOverride });
            }}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 disabled:opacity-50 ${
              settings.demoModeOverride || !geminiConfigured
                ? 'bg-[#6D28D9]'
                : 'bg-[#D6CEE8] dark:bg-[#32294A]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                settings.demoModeOverride || !geminiConfigured ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {blockedIds.length > 0 && (
          <div className="py-4 space-y-2.5">
            <p className="text-sm font-semibold">Blocked Characters ({blockedIds.length})</p>
            <div className="space-y-2">
              {blockedIds.map((id) => {
                const char = getCharacterById(id);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F7F5FC] dark:bg-[#1F1832]"
                  >
                    <span className="text-xs font-medium">{char?.name || id}</span>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        unblockCharacter(id);
                      }}
                      className="text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                    >
                      Unblock
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Export & Delete Data */}
        <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('medium');
              exportAllData();
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#F4F0FC] dark:bg-[#231B38] text-[#4C1D95] dark:text-[#DDD6FE] text-xs font-semibold flex items-center justify-center gap-2 sneha-press"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export My Sneha Data (JSON)</span>
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('warning');
                  resetAccount();
                  setConfirmDelete(false);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Delete Account
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[42px] px-3 text-xs text-[#6E6488]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setConfirmDelete(true);
              }}
              className="min-h-[42px] px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 sneha-press"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Account & Reset</span>
            </button>
          )}
        </div>
      </section>

      {/* Help & About Sneha */}
      <section className="rounded-3xl bg-white dark:bg-[#161124] border border-[#6D28D9]/10 dark:border-white/10 p-6 space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold">
          <HelpCircle className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
          <span>About Sneha</span>
        </div>
        <p className="text-xs text-[#5E527C] dark:text-[#B4A9CF] leading-relaxed">
          Sneha is a multilingual space for meeting fictional AI companions, practicing languages,
          and exploring stories. Every character is clearly marked as AI, and your conversations,
          memories, and privacy controls stay in your hands.
        </p>
      </section>
    </div>
  );
}
