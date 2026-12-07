export type LanguageOption =
  | 'Telugu'
  | 'English'
  | 'Hindi'
  | 'Tamil'
  | 'Kannada'
  | 'Malayalam'
  | 'Bengali'
  | 'Marathi';

export type TeluguDialect = 'Telangana Telugu' | 'Andhra Telugu' | 'Neutral Telugu';

export type CharacterCategory =
  | 'Friends'
  | 'Girlfriend / Boyfriend'
  | 'Mentors'
  | 'Intellectuals'
  | 'Philosophers'
  | 'Career Guides'
  | 'Funny Personalities'
  | 'Creative People'
  | 'Language Partners';

export type RelationshipStage =
  | 'First Meeting'
  | 'Getting Familiar'
  | 'Acquaintance'
  | 'Friendship'
  | 'Close Friendship'
  | 'Trusted Connection';

export const RELATIONSHIP_STAGES: RelationshipStage[] = [
  'First Meeting',
  'Getting Familiar',
  'Acquaintance',
  'Friendship',
  'Close Friendship',
  'Trusted Connection',
];

export const ALL_LANGUAGES: LanguageOption[] = [
  'Telugu',
  'English',
  'Hindi',
  'Tamil',
  'Kannada',
  'Malayalam',
  'Bengali',
  'Marathi',
];

export const ALL_CATEGORIES: CharacterCategory[] = [
  'Friends',
  'Girlfriend / Boyfriend',
  'Mentors',
  'Intellectuals',
  'Philosophers',
  'Career Guides',
  'Funny Personalities',
  'Creative People',
  'Language Partners',
];

export interface FirstMeetingScenario {
  setting: 'College' | 'Cafe' | 'Workplace' | 'Bookstore' | 'Studio' | 'Courtyard' | 'Custom';
  location: string;
  title: string;
  description: string;
  openingLine: string;
}

export interface Character {
  id: string;
  name: string;
  age: number;
  role: string;
  category: CharacterCategory;
  relationshipTypes: string[];
  avatarUrl?: string;
  avatarAccent?: string;
  initials: string;
  tagline: string;
  personality: string;
  personalityTraits: string[];
  background: string;
  hobbies: string[];
  interests: string[];
  communicationStyle: string;
  opinions: string[];
  personalGoals: string[];
  languages: LanguageOption[];
  teluguDialect?: TeluguDialect;
  isRomanticCategory?: boolean;
  trending?: boolean;
  firstMeetingScenario: FirstMeetingScenario;
  sampleStarters: string[];
  isCustom?: boolean;
  createdAt?: string;
}

export interface ChatMessage {
  id: string;
  characterId: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isVoiceNote?: boolean;
  voiceDurationSec?: number;
  source?: 'gemini' | 'demo' | 'scenario';
}

export type MemoryCategory = 'personal' | 'interest' | 'moment' | 'preference';

export interface MemoryItem {
  id: string;
  characterId: string;
  content: string;
  category: MemoryCategory;
  createdAt: string;
  updatedAt?: string;
}

export interface RelationshipMilestone {
  id: string;
  title: string;
  date: string;
}

export interface RelationshipState {
  characterId: string;
  stage: RelationshipStage;
  depthScore: number; // 0 - 100 contextual bond progression
  sharedInterests: string[];
  milestones: RelationshipMilestone[];
  sharedExperiences: string[];
  romanticEnabled: boolean;
  metAt: string;
  lastInteractionAt: string;
}

export interface UserProfile {
  name: string;
  avatarUrl?: string;
  bio: string;
  preferredLanguage: LanguageOption;
  teluguDialect: TeluguDialect;
  interests: string[];
  relationshipPreferences: string[];
  isAdultConfirmed: boolean;
  onboardingCompleted: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  memoryEnabled: boolean;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  demoModeOverride: boolean;
}

export interface SafetyReport {
  id: string;
  characterId: string;
  reason: string;
  createdAt: string;
}

export type ActiveTab = 'home' | 'discover' | 'chats' | 'memory' | 'settings';
