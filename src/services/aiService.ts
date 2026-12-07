import type {
  Character,
  ChatMessage,
  MemoryCategory,
  MemoryItem,
  RelationshipState,
  UserProfile,
} from '../types/sneha';

export interface ServerHealth {
  status: string;
  geminiConfigured: boolean;
}

export interface AIChatResponse {
  reply: string;
  extractedMemory: string;
  memoryCategory: MemoryCategory | 'none';
  relationshipImpact: number;
  milestoneNote: string;
  followUpSuggestion: string;
  source: 'gemini' | 'demo';
}

export async function checkServerHealth(): Promise<ServerHealth> {
  try {
    const res = await fetch('/api/health', {
      headers: { Accept: 'application/json' },
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !contentType.includes('application/json')) {
      return { status: 'offline', geminiConfigured: false };
    }
    const data = (await res.json()) as Partial<ServerHealth>;
    return {
      status: typeof data.status === 'string' ? data.status : 'ok',
      geminiConfigured: Boolean(data.geminiConfigured),
    };
  } catch {
    return { status: 'offline', geminiConfigured: false };
  }
}

export async function sendMessageToAI(params: {
  character: Character;
  userProfile: UserProfile;
  relationship: RelationshipState;
  memories: MemoryItem[];
  memoryEnabled: boolean;
  history: ChatMessage[];
  userMessage: string;
  isVoiceNote?: boolean;
  forceDemoMode?: boolean;
}): Promise<AIChatResponse> {
  if (params.forceDemoMode) {
    return generateLocalDemoResponse(params);
  }

  const payload = JSON.stringify({
    character: {
      name: params.character.name,
      age: params.character.age,
      role: params.character.role,
      category: params.character.category,
      personality: params.character.personality,
      background: params.character.background,
      hobbies: params.character.hobbies,
      communicationStyle: params.character.communicationStyle,
      opinions: params.character.opinions,
      personalGoals: params.character.personalGoals,
      languages: params.character.languages,
      teluguDialect: params.character.teluguDialect,
      firstMeetingScenario: {
        setting: params.character.firstMeetingScenario.setting,
        description: params.character.firstMeetingScenario.description,
      },
      isRomanticCategory: params.character.isRomanticCategory,
    },
    userProfile: {
      name: params.userProfile.name,
      preferredLanguage: params.userProfile.preferredLanguage,
      teluguDialect: params.userProfile.teluguDialect,
      interests: params.userProfile.interests,
      isAdultConfirmed: params.userProfile.isAdultConfirmed,
    },
    relationship: {
      stage: params.relationship.stage,
      romanticEnabled: params.relationship.romanticEnabled,
      milestones: params.relationship.milestones.map((m) => m.title),
    },
    memories: params.memories.map((m) => ({
      content: m.content,
      category: m.category,
    })),
    memoryEnabled: params.memoryEnabled,
    history: params.history.slice(-14).map((m) => ({
      sender: m.sender,
      text: m.text,
    })),
    userMessage: params.userMessage,
    isVoiceNote: params.isVoiceNote,
  });

  const executeChatRequest = async (): Promise<{ response: Response; isJson: boolean }> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25_000);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: payload,
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      return { response: res, isJson: contentType.includes('application/json') };
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('Request timed out. Please tap Retry to send again.');
      }
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  let attempt = await executeChatRequest();

  // Retry once briefly if the backend was mid-restart and returned an HTML fallback
  if (!attempt.isJson) {
    await new Promise((resolve) => window.setTimeout(resolve, 800));
    attempt = await executeChatRequest();
  }

  const { response, isJson } = attempt;

  // Never call response.json() on HTML or non-JSON responses; fall back cleanly to local demo mode
  if (!isJson) {
    return generateLocalDemoResponse(params);
  }

  let parsed: Record<string, unknown> = {};
  try {
    parsed = (await response.json()) as Record<string, unknown>;
  } catch {
    return generateLocalDemoResponse(params);
  }

  if (response.status === 503 && parsed?.error === 'GEMINI_NOT_CONFIGURED') {
    return generateLocalDemoResponse(params);
  }

  if (!response.ok) {
    const msg =
      typeof parsed?.message === 'string' && parsed.message.trim()
        ? parsed.message
        : `AI request failed (${response.status})`;
    throw new Error(msg);
  }

  return {
    reply: typeof parsed.reply === 'string' ? parsed.reply : 'Hey, tell me more!',
    extractedMemory: typeof parsed.extractedMemory === 'string' ? parsed.extractedMemory : '',
    memoryCategory: (parsed.memoryCategory as MemoryCategory | 'none') || 'none',
    relationshipImpact: typeof parsed.relationshipImpact === 'number' ? parsed.relationshipImpact : 4,
    milestoneNote: typeof parsed.milestoneNote === 'string' ? parsed.milestoneNote : '',
    followUpSuggestion:
      typeof parsed.followUpSuggestion === 'string' ? parsed.followUpSuggestion : '',
    source: 'gemini',
  };
}

// Local sample reply generator used when offline demo mode is active or server credentials are unset.
async function generateLocalDemoResponse(params: {
  character: Character;
  userProfile: UserProfile;
  userMessage: string;
}): Promise<AIChatResponse> {
  await new Promise((resolve) => setTimeout(resolve, 650));
  const msg = params.userMessage.toLowerCase();
  const teluguWordPattern = /\b(em|ela|ra|nuvvu|cheppu|enti|kadha|baga|nenu|meeru)\b/i;
  const isTelugu =
    params.character.languages.includes('Telugu') &&
    (teluguWordPattern.test(msg) || params.userProfile.preferredLanguage === 'Telugu');

  let reply = '';
  if (msg.includes('em chesthunnav')) {
    reply =
      params.character.teluguDialect === 'Andhra Telugu'
        ? 'Em ledu, window pakkana kurchoni coffee taguthunna. Meeru cheppandi, ivala day ela jarigindi? ✨'
        : 'Em ledu ra, just music vintunna. Nuvvu cheppu, ivala ela gadichindi? 😂';
  } else if (isTelugu) {
    reply = `Haha nice ra ${params.userProfile.name || 'mama'}! Naku kuda adi interesting anipinchindi. Actually ${params.character.opinions[0]} — nuvvu em antav?`;
  } else if (msg.includes('hindi') || msg.includes('kya')) {
    reply = `Arre mast sawaal hai! Honestly, ${params.character.opinions[0]} Tumhara scene kya chal raha hai aajkal?`;
  } else {
    reply = `That’s honestly a great point, ${params.userProfile.name || 'friend'}. From my perspective, ${params.character.opinions[0].toLowerCase()} What made you think about that today?`;
  }

  const extractedMemory =
    params.userMessage.length > 26
      ? `Shared thoughts about: "${params.userMessage.slice(0, 52)}${params.userMessage.length > 52 ? '...' : ''}"`
      : '';

  return {
    reply,
    extractedMemory,
    memoryCategory: extractedMemory ? 'moment' : 'none',
    relationshipImpact: 6,
    milestoneNote: '',
    followUpSuggestion: isTelugu ? 'Inka cheppu, nee plan enti?' : 'Tell me your honest take on this',
    source: 'demo',
  };
}
