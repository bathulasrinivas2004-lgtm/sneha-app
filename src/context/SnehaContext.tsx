import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BUILTIN_CHARACTERS,
  INITIAL_MEMORIES,
  INITIAL_MESSAGES,
  INITIAL_RELATIONSHIPS,
} from '../data/characters';
import { checkServerHealth } from '../services/aiService';
import type {
  AppSettings,
  Character,
  ChatMessage,
  MemoryCategory,
  MemoryItem,
  RelationshipStage,
  RelationshipState,
  SafetyReport,
  UserProfile,
} from '../types/sneha';
import { setFeedbackPreferences } from '../utils/haptics';

const STORAGE_KEY = 'sneha_ai_world_v1';

interface PersistedState {
  userProfile: UserProfile;
  customCharacters: Character[];
  messagesByCharacter: Record<string, ChatMessage[]>;
  relationships: Record<string, RelationshipState>;
  memories: MemoryItem[];
  settings: AppSettings;
  blockedIds: string[];
  reports: SafetyReport[];
}

const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Srinivas',
  bio: 'Exploring genuine conversations, music, and creative stories.',
  preferredLanguage: 'Telugu',
  teluguDialect: 'Telangana Telugu',
  interests: ['Music', 'Cinema', 'Technology', 'Coffee & Food'],
  relationshipPreferences: ['AI Friends & Best Friends', 'Intellectual Companions', 'Career & Life Mentors'],
  isAdultConfirmed: true,
  onboardingCompleted: false,
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  memoryEnabled: true,
  hapticsEnabled: true,
  soundEnabled: true,
  notificationsEnabled: true,
  demoModeOverride: false,
};

function computeStageFromScore(score: number): RelationshipStage {
  if (score >= 88) return 'Trusted Connection';
  if (score >= 70) return 'Close Friendship';
  if (score >= 50) return 'Friendship';
  if (score >= 32) return 'Acquaintance';
  if (score >= 16) return 'Getting Familiar';
  return 'First Meeting';
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function sanitizeAvatarUrl(url: unknown): string | undefined {
  if (typeof url !== 'string' || !url.trim()) return undefined;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  return undefined;
}

function validateMessagesMap(raw: unknown): Record<string, ChatMessage[]> {
  if (!isRecord(raw)) return INITIAL_MESSAGES;
  const result: Record<string, ChatMessage[]> = {};
  for (const [charId, list] of Object.entries(raw)) {
    if (!Array.isArray(list)) continue;
    result[charId] = list
      .filter(
        (m): m is ChatMessage =>
          isRecord(m) &&
          typeof m.id === 'string' &&
          (m.sender === 'user' || m.sender === 'ai') &&
          typeof m.text === 'string' &&
          typeof m.timestamp === 'string'
      )
      .slice(-200);
  }
  return Object.keys(result).length > 0 ? result : INITIAL_MESSAGES;
}

function validateRelationshipsMap(raw: unknown): Record<string, RelationshipState> {
  if (!isRecord(raw)) return INITIAL_RELATIONSHIPS;
  const result: Record<string, RelationshipState> = {};
  for (const [charId, rel] of Object.entries(raw)) {
    if (!isRecord(rel) || typeof rel.stage !== 'string') continue;
    result[charId] = {
      characterId: typeof rel.characterId === 'string' ? rel.characterId : charId,
      stage: rel.stage as RelationshipStage,
      depthScore: typeof rel.depthScore === 'number' ? Math.max(0, Math.min(100, rel.depthScore)) : 8,
      sharedInterests: Array.isArray(rel.sharedInterests)
        ? rel.sharedInterests.filter((i): i is string => typeof i === 'string')
        : [],
      milestones: Array.isArray(rel.milestones)
        ? rel.milestones.filter(
            (m): m is { id: string; title: string; date: string } =>
              isRecord(m) && typeof m.id === 'string' && typeof m.title === 'string'
          )
        : [],
      sharedExperiences: Array.isArray(rel.sharedExperiences)
        ? rel.sharedExperiences.filter((s): s is string => typeof s === 'string')
        : [],
      romanticEnabled: Boolean(rel.romanticEnabled),
      metAt: typeof rel.metAt === 'string' ? rel.metAt : 'Today',
      lastInteractionAt: typeof rel.lastInteractionAt === 'string' ? rel.lastInteractionAt : 'Just now',
    };
  }
  return Object.keys(result).length > 0 ? result : INITIAL_RELATIONSHIPS;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!isRecord(parsed)) throw new Error('Invalid state payload');

      const rawUser = isRecord(parsed.userProfile) ? parsed.userProfile : {};
      const rawSettings = isRecord(parsed.settings) ? parsed.settings : {};

      const userProfile: UserProfile = {
        name: typeof rawUser.name === 'string' && rawUser.name.trim() ? rawUser.name.slice(0, 60) : DEFAULT_USER_PROFILE.name,
        avatarUrl: sanitizeAvatarUrl(rawUser.avatarUrl),
        bio: typeof rawUser.bio === 'string' ? rawUser.bio.slice(0, 300) : DEFAULT_USER_PROFILE.bio,
        preferredLanguage: (typeof rawUser.preferredLanguage === 'string'
          ? rawUser.preferredLanguage
          : DEFAULT_USER_PROFILE.preferredLanguage) as UserProfile['preferredLanguage'],
        teluguDialect: (typeof rawUser.teluguDialect === 'string'
          ? rawUser.teluguDialect
          : DEFAULT_USER_PROFILE.teluguDialect) as UserProfile['teluguDialect'],
        interests: Array.isArray(rawUser.interests)
          ? rawUser.interests.filter((i): i is string => typeof i === 'string')
          : DEFAULT_USER_PROFILE.interests,
        relationshipPreferences: Array.isArray(rawUser.relationshipPreferences)
          ? rawUser.relationshipPreferences.filter((i): i is string => typeof i === 'string')
          : DEFAULT_USER_PROFILE.relationshipPreferences,
        isAdultConfirmed:
          typeof rawUser.isAdultConfirmed === 'boolean'
            ? rawUser.isAdultConfirmed
            : DEFAULT_USER_PROFILE.isAdultConfirmed,
        onboardingCompleted: Boolean(rawUser.onboardingCompleted),
      };

      const settings: AppSettings = {
        theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
        memoryEnabled:
          typeof rawSettings.memoryEnabled === 'boolean'
            ? rawSettings.memoryEnabled
            : DEFAULT_SETTINGS.memoryEnabled,
        hapticsEnabled:
          typeof rawSettings.hapticsEnabled === 'boolean'
            ? rawSettings.hapticsEnabled
            : DEFAULT_SETTINGS.hapticsEnabled,
        soundEnabled:
          typeof rawSettings.soundEnabled === 'boolean'
            ? rawSettings.soundEnabled
            : DEFAULT_SETTINGS.soundEnabled,
        notificationsEnabled:
          typeof rawSettings.notificationsEnabled === 'boolean'
            ? rawSettings.notificationsEnabled
            : DEFAULT_SETTINGS.notificationsEnabled,
        demoModeOverride: Boolean(rawSettings.demoModeOverride),
      };

      const customCharacters = Array.isArray(parsed.customCharacters)
        ? parsed.customCharacters
            .filter((c): c is Character => isRecord(c) && typeof c.id === 'string' && typeof c.name === 'string')
            .map((c) => ({ ...c, avatarUrl: sanitizeAvatarUrl(c.avatarUrl) }))
        : [];

      const memories = Array.isArray(parsed.memories)
        ? parsed.memories.filter(
            (m): m is MemoryItem =>
              isRecord(m) &&
              typeof m.id === 'string' &&
              typeof m.characterId === 'string' &&
              typeof m.content === 'string'
          )
        : INITIAL_MEMORIES;

      const blockedIds = Array.isArray(parsed.blockedIds)
        ? parsed.blockedIds.filter((id): id is string => typeof id === 'string')
        : [];

      const reports = Array.isArray(parsed.reports)
        ? parsed.reports.filter(
            (r): r is SafetyReport =>
              isRecord(r) && typeof r.id === 'string' && typeof r.characterId === 'string'
          )
        : [];

      return {
        userProfile,
        customCharacters,
        messagesByCharacter: validateMessagesMap(parsed.messagesByCharacter),
        relationships: validateRelationshipsMap(parsed.relationships),
        memories,
        settings,
        blockedIds,
        reports,
      };
    }
  } catch {
    // Recover gracefully if stored data is malformed or unavailable
  }
  return {
    userProfile: DEFAULT_USER_PROFILE,
    customCharacters: [],
    messagesByCharacter: INITIAL_MESSAGES,
    relationships: INITIAL_RELATIONSHIPS,
    memories: INITIAL_MEMORIES,
    settings: DEFAULT_SETTINGS,
    blockedIds: [],
    reports: [],
  };
}

interface SnehaContextValue {
  userProfile: UserProfile;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  characters: Character[];
  allUnblockedCharacters: Character[];
  getCharacterById: (id: string) => Character | undefined;
  addCustomCharacter: (char: Character) => void;
  updateCustomCharacter: (char: Character) => void;
  deleteCustomCharacter: (id: string) => void;
  messagesByCharacter: Record<string, ChatMessage[]>;
  appendMessage: (characterId: string, msg: ChatMessage) => void;
  clearConversation: (characterId: string) => void;
  ensureFirstMeeting: (characterId: string) => void;
  relationships: Record<string, RelationshipState>;
  recordRelationshipProgress: (
    characterId: string,
    impactDelta: number,
    milestoneNote?: string
  ) => { stageChanged: boolean; newStage: RelationshipStage };
  toggleRomanticProgression: (characterId: string) => void;
  memories: MemoryItem[];
  addMemory: (characterId: string, content: string, category: MemoryCategory) => void;
  updateMemory: (id: string, content: string, category: MemoryCategory) => void;
  deleteMemory: (id: string) => void;
  clearMemoriesForCharacter: (characterId?: string) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  blockedIds: string[];
  blockCharacter: (characterId: string) => void;
  unblockCharacter: (characterId: string) => void;
  reportCharacter: (characterId: string, reason: string) => void;
  reports: SafetyReport[];
  geminiConfigured: boolean;
  exportAllData: () => void;
  resetAccount: () => void;
}

const SnehaContext = createContext<SnehaContextValue | null>(null);

export function SnehaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(true);

  useEffect(() => {
    checkServerHealth().then((health) => {
      setGeminiConfigured(health.geminiConfigured);
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Sync Tailwind v4 .dark class
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Sync haptics & tactile click sound preferences
  useEffect(() => {
    setFeedbackPreferences({
      hapticsEnabled: state.settings.hapticsEnabled,
      soundEnabled: state.settings.soundEnabled,
    });
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const characters = useMemo(
    () => [...state.customCharacters, ...BUILTIN_CHARACTERS],
    [state.customCharacters]
  );

  const allUnblockedCharacters = useMemo(
    () => characters.filter((c) => !state.blockedIds.includes(c.id)),
    [characters, state.blockedIds]
  );

  const getCharacterById = (id: string) => characters.find((c) => c.id === id);

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      userProfile: { ...prev.userProfile, ...patch },
    }));
  };

  const addCustomCharacter = (char: Character) => {
    setState((prev) => ({
      ...prev,
      customCharacters: [char, ...prev.customCharacters],
    }));
  };

  const updateCustomCharacter = (char: Character) => {
    setState((prev) => ({
      ...prev,
      customCharacters: prev.customCharacters.map((c) => (c.id === char.id ? char : c)),
    }));
  };

  const deleteCustomCharacter = (id: string) => {
    setState((prev) => ({
      ...prev,
      customCharacters: prev.customCharacters.filter((c) => c.id !== id),
    }));
  };

  const ensureFirstMeeting = (characterId: string) => {
    const char = characters.find((c) => c.id === characterId);
    if (!char) return;
    setState((prev) => {
      const existingMsgs = prev.messagesByCharacter[characterId];
      const existingRel = prev.relationships[characterId];
      if (existingMsgs && existingMsgs.length > 0 && existingRel) {
        return prev;
      }
      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const shared = char.interests.filter((i) =>
        prev.userProfile.interests.some((ui) => ui.toLowerCase().includes(i.toLowerCase()) || i.toLowerCase().includes(ui.toLowerCase()))
      );
      return {
        ...prev,
        messagesByCharacter: {
          ...prev.messagesByCharacter,
          [characterId]:
            existingMsgs && existingMsgs.length > 0
              ? existingMsgs
              : [
                  {
                    id: `msg-intro-${characterId}-${Date.now()}`,
                    characterId,
                    sender: 'ai',
                    text: char.firstMeetingScenario.openingLine,
                    timestamp: nowLabel,
                    source: 'scenario',
                  },
                ],
        },
        relationships: {
          ...prev.relationships,
          [characterId]: existingRel || {
            characterId,
            stage: 'First Meeting',
            depthScore: 8,
            sharedInterests: shared.length > 0 ? shared : char.interests.slice(0, 2),
            milestones: [
              {
                id: `ms-meet-${Date.now()}`,
                title: `First met at ${char.firstMeetingScenario.location}`,
                date: 'Today',
              },
            ],
            sharedExperiences: [`${char.firstMeetingScenario.title} (${char.firstMeetingScenario.setting} Roleplay)`],
            romanticEnabled: false,
            metAt: 'Today',
            lastInteractionAt: 'Just now',
          },
        },
      };
    });
  };

  const appendMessage = (characterId: string, msg: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      messagesByCharacter: {
        ...prev.messagesByCharacter,
        [characterId]: [...(prev.messagesByCharacter[characterId] || []), msg],
      },
      relationships: prev.relationships[characterId]
        ? {
            ...prev.relationships,
            [characterId]: {
              ...prev.relationships[characterId],
              lastInteractionAt: 'Just now',
            },
          }
        : prev.relationships,
    }));
  };

  const clearConversation = (characterId: string) => {
    const char = characters.find((c) => c.id === characterId);
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setState((prev) => ({
      ...prev,
      messagesByCharacter: {
        ...prev.messagesByCharacter,
        [characterId]: char
          ? [
              {
                id: `msg-reset-${Date.now()}`,
                characterId,
                sender: 'ai',
                text: char.firstMeetingScenario.openingLine,
                timestamp: nowLabel,
                source: 'scenario',
              },
            ]
          : [],
      },
    }));
  };

  const recordRelationshipProgress = (
    characterId: string,
    impactDelta: number,
    milestoneNote?: string
  ): { stageChanged: boolean; newStage: RelationshipStage } => {
    let stageChanged = false;
    let computedStage: RelationshipStage = 'First Meeting';

    setState((prev) => {
      const current = prev.relationships[characterId];
      if (!current) return prev;
      const nextScore = Math.min(100, Math.max(0, current.depthScore + Math.max(0, Math.min(15, impactDelta))));
      const nextStage = computeStageFromScore(nextScore);
      stageChanged = nextStage !== current.stage;
      computedStage = nextStage;

      const nextMilestones = [...current.milestones];
      if (milestoneNote && milestoneNote.trim()) {
        nextMilestones.unshift({
          id: `ms-${Date.now()}`,
          title: milestoneNote.trim(),
          date: 'Today',
        });
      }
      if (stageChanged) {
        nextMilestones.unshift({
          id: `ms-stage-${Date.now()}`,
          title: `Connection deepened to ${nextStage}`,
          date: 'Today',
        });
      }

      return {
        ...prev,
        relationships: {
          ...prev.relationships,
          [characterId]: {
            ...current,
            depthScore: nextScore,
            stage: nextStage,
            milestones: nextMilestones.slice(0, 12),
            lastInteractionAt: 'Just now',
          },
        },
      };
    });

    return { stageChanged, newStage: computedStage };
  };

  const toggleRomanticProgression = (characterId: string) => {
    setState((prev) => {
      const current = prev.relationships[characterId];
      if (!current || !prev.userProfile.isAdultConfirmed) return prev;
      return {
        ...prev,
        relationships: {
          ...prev.relationships,
          [characterId]: {
            ...current,
            romanticEnabled: !current.romanticEnabled,
          },
        },
      };
    });
  };

  const addMemory = (characterId: string, content: string, category: MemoryCategory) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setState((prev) => {
      const duplicate = prev.memories.some(
        (m) => m.characterId === characterId && m.content.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) return prev;
      return {
        ...prev,
        memories: [
          {
            id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            characterId,
            content: trimmed,
            category,
            createdAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
          },
          ...prev.memories,
        ],
      };
    });
  };

  const updateMemory = (id: string, content: string, category: MemoryCategory) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.id === id ? { ...m, content: content.trim(), category, updatedAt: 'Edited' } : m
      ),
    }));
  };

  const deleteMemory = (id: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  const clearMemoriesForCharacter = (characterId?: string) => {
    setState((prev) => ({
      ...prev,
      memories: characterId ? prev.memories.filter((m) => m.characterId !== characterId) : [],
    }));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const blockCharacter = (characterId: string) => {
    setState((prev) => ({
      ...prev,
      blockedIds: prev.blockedIds.includes(characterId)
        ? prev.blockedIds
        : [...prev.blockedIds, characterId],
    }));
  };

  const unblockCharacter = (characterId: string) => {
    setState((prev) => ({
      ...prev,
      blockedIds: prev.blockedIds.filter((id) => id !== characterId),
    }));
  };

  const reportCharacter = (characterId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      reports: [
        {
          id: `rep-${Date.now()}`,
          characterId,
          reason,
          createdAt: new Date().toISOString(),
        },
        ...prev.reports,
      ],
    }));
  };

  const exportAllData = () => {
    const sanitizedExport = {
      exportedAt: new Date().toISOString(),
      profile: {
        name: state.userProfile.name,
        bio: state.userProfile.bio,
        preferredLanguage: state.userProfile.preferredLanguage,
        teluguDialect: state.userProfile.teluguDialect,
        interests: state.userProfile.interests,
        relationshipPreferences: state.userProfile.relationshipPreferences,
      },
      customCharacters: state.customCharacters,
      conversations: state.messagesByCharacter,
      relationships: state.relationships,
      memories: state.memories,
      preferences: {
        theme: state.settings.theme,
        memoryEnabled: state.settings.memoryEnabled,
        hapticsEnabled: state.settings.hapticsEnabled,
        soundEnabled: state.settings.soundEnabled,
        notificationsEnabled: state.settings.notificationsEnabled,
      },
    };
    const blob = new Blob([JSON.stringify(sanitizedExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sneha-world-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAccount = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
    setState({
      userProfile: { ...DEFAULT_USER_PROFILE, onboardingCompleted: false },
      customCharacters: [],
      messagesByCharacter: INITIAL_MESSAGES,
      relationships: INITIAL_RELATIONSHIPS,
      memories: INITIAL_MEMORIES,
      settings: DEFAULT_SETTINGS,
      blockedIds: [],
      reports: [],
    });
  };

  return (
    <SnehaContext.Provider
      value={{
        userProfile: state.userProfile,
        updateUserProfile,
        characters,
        allUnblockedCharacters,
        getCharacterById,
        addCustomCharacter,
        updateCustomCharacter,
        deleteCustomCharacter,
        messagesByCharacter: state.messagesByCharacter,
        appendMessage,
        clearConversation,
        ensureFirstMeeting,
        relationships: state.relationships,
        recordRelationshipProgress,
        toggleRomanticProgression,
        memories: state.memories,
        addMemory,
        updateMemory,
        deleteMemory,
        clearMemoriesForCharacter,
        settings: state.settings,
        updateSettings,
        blockedIds: state.blockedIds,
        blockCharacter,
        unblockCharacter,
        reportCharacter,
        reports: state.reports,
        geminiConfigured,
        exportAllData,
        resetAccount,
      }}
    >
      {children}
    </SnehaContext.Provider>
  );
}

export function useSneha() {
  const ctx = useContext(SnehaContext);
  if (!ctx) throw new Error('useSneha must be used inside SnehaProvider');
  return ctx;
}
