import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  Brain,
  Flag,
  Info,
  MapPin,
  Mic,
  MoreHorizontal,
  RefreshCw,
  Smile,
  Square,
  Trash2,
  UserX,
  Volume2,
  X,
} from 'lucide-react';
import { sendMessageToAI } from '../services/aiService';
import type { MemoryCategory } from '../types/sneha';
import { useSneha } from '../context/SnehaContext';
import { triggerHaptic } from '../utils/haptics';
import { CharacterAvatar } from './CharacterAvatar';

interface ChatViewProps {
  characterId: string;
  prefillPrompt?: string;
  onConsumePrefill?: () => void;
  onBack?: () => void;
  onOpenProfile: (characterId: string) => void;
  onOpenMemory: (characterId: string) => void;
  embedded?: boolean;
}

const QUICK_EMOJIS = ['😂', '💜', '✨', '😊', '🔥', '☕', '🎧', '🙌', '🤔', '🥹', '🎶', '👏'];

export function ChatView({
  characterId,
  prefillPrompt,
  onConsumePrefill,
  onBack,
  onOpenProfile,
  onOpenMemory,
  embedded = false,
}: ChatViewProps) {
  const {
    getCharacterById,
    messagesByCharacter,
    relationships,
    memories,
    userProfile,
    settings,
    geminiConfigured,
    ensureFirstMeeting,
    appendMessage,
    clearConversation,
    recordRelationshipProgress,
    addMemory,
    blockCharacter,
    reportCharacter,
  } = useSneha();

  const character = getCharacterById(characterId);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportText, setReportText] = useState('');
  const [showScenarioCard, setShowScenarioCard] = useState(true);
  const [dynamicSuggestion, setDynamicSuggestion] = useState<string>('');
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceDraft, setVoiceDraft] = useState('');
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const timerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureFirstMeeting(characterId);
    setErrorMsg(null);
    setDynamicSuggestion('');
    setShowMenu(false);
    setShowEmojis(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [characterId]);

  useEffect(() => {
    if (prefillPrompt) {
      setInputText(prefillPrompt);
      onConsumePrefill?.();
    }
  }, [prefillPrompt, onConsumePrefill]);

  const messages = messagesByCharacter[characterId] || [];
  const relationship = relationships[characterId];
  const characterMemories = memories.filter((m) => m.characterId === characterId);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages.length, isTyping]);

  useEffect(() => {
    if (!toastNotice) return;
    const t = window.setTimeout(() => setToastNotice(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastNotice]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  if (!character) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center">
        <p className="text-sm text-[#5E527C] dark:text-[#A99EC7]">
          Select a conversation to begin chatting.
        </p>
      </div>
    );
  }

  const handleSend = async (
    overrideText?: string,
    isVoiceNote = false,
    durationSec = 0,
    skipAppendUser = false
  ) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || isTyping) return;

    triggerHaptic('messageSent');
    setErrorMsg(null);
    setShowEmojis(false);
    if (!overrideText) setInputText('');

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const historyForAI = skipAppendUser
      ? messages
      : [
          ...messages,
          {
            id: `msg-u-${Date.now()}`,
            characterId: character.id,
            sender: 'user' as const,
            text,
            timestamp: nowTime,
            isVoiceNote,
            voiceDurationSec: isVoiceNote ? Math.max(2, durationSec) : undefined,
          },
        ];

    if (!skipAppendUser) {
      appendMessage(character.id, historyForAI[historyForAI.length - 1]);
    }
    setIsTyping(true);

    try {
      const currentRel = relationship || {
        characterId: character.id,
        stage: 'First Meeting' as const,
        depthScore: 8,
        sharedInterests: character.interests.slice(0, 2),
        milestones: [],
        sharedExperiences: [],
        romanticEnabled: false,
        metAt: 'Today',
        lastInteractionAt: 'Just now',
      };

      const aiRes = await sendMessageToAI({
        character,
        userProfile,
        relationship: currentRel,
        memories: characterMemories,
        memoryEnabled: settings.memoryEnabled,
        history: historyForAI,
        userMessage: text,
        isVoiceNote,
        forceDemoMode: settings.demoModeOverride || !geminiConfigured,
      });

      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      appendMessage(character.id, {
        id: `msg-a-${Date.now()}`,
        characterId: character.id,
        sender: 'ai',
        text: aiRes.reply,
        timestamp: replyTime,
        source: aiRes.source,
      });

      triggerHaptic('messageReceived');

      if (aiRes.followUpSuggestion) {
        setDynamicSuggestion(aiRes.followUpSuggestion);
      }

      const progress = recordRelationshipProgress(
        character.id,
        aiRes.relationshipImpact,
        aiRes.milestoneNote
      );

      if (
        settings.memoryEnabled &&
        aiRes.extractedMemory &&
        aiRes.memoryCategory !== 'none'
      ) {
        const validCat: MemoryCategory =
          aiRes.memoryCategory === 'personal' ||
          aiRes.memoryCategory === 'interest' ||
          aiRes.memoryCategory === 'moment' ||
          aiRes.memoryCategory === 'preference'
            ? aiRes.memoryCategory
            : 'moment';
        addMemory(character.id, aiRes.extractedMemory, validCat);
        setToastNotice(
          progress.stageChanged
            ? `Connection deepened to ${progress.newStage} · Memory saved`
            : `Memory saved: "${aiRes.extractedMemory.slice(0, 48)}${aiRes.extractedMemory.length > 48 ? '...' : ''}"`
        );
      } else if (progress.stageChanged) {
        triggerHaptic('success');
        setToastNotice(`Relationship progressed to ${progress.newStage}`);
      }
    } catch (err: unknown) {
      triggerHaptic('warning');
      const msg = err instanceof Error ? err.message : 'Could not reach Sneha AI right now.';
      setErrorMsg(msg);
    } finally {
      setIsTyping(false);
    }
  };

  const startVoiceRecording = () => {
    triggerHaptic('medium');
    setIsRecording(true);
    setRecordSeconds(0);
    setVoiceDraft('');

    timerRef.current = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);

    const SpeechRecognitionAPI =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (SpeechRecognitionAPI) {
      try {
        const rec = new SpeechRecognitionAPI() as {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
          onerror: () => void;
          start: () => void;
          stop: () => void;
        };
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = userProfile.preferredLanguage === 'Telugu' ? 'te-IN' : 'en-IN';
        rec.onresult = (event) => {
          let full = '';
          for (let i = 0; i < event.results.length; i++) {
            full += event.results[i][0].transcript + ' ';
          }
          setVoiceDraft(full.trim());
        };
        rec.onerror = () => {};
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // Fallback to manual voice note text if browser blocks speech API
      }
    }
  };

  const stopVoiceRecording = (shouldSend: boolean) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    const duration = recordSeconds;
    const finalTranscript =
      voiceDraft.trim() ||
      (userProfile.preferredLanguage === 'Telugu'
        ? 'Hey! Voice note pampincha — em chesthunnav?'
        : 'Hey, just sent you a quick voice note — how is your day going?');
    setIsRecording(false);
    setRecordSeconds(0);
    setVoiceDraft('');

    if (shouldSend) {
      handleSend(finalTranscript, true, duration);
    } else {
      triggerHaptic('light');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const starterPrompts = dynamicSuggestion
    ? [dynamicSuggestion, ...character.sampleStarters.slice(0, 2)]
    : character.sampleStarters.slice(0, 3);

  return (
    <div
      className={`flex flex-col ${
        embedded ? 'h-full' : 'h-[100dvh] lg:h-[calc(100dvh-2rem)]'
      } w-full overflow-hidden sneha-chat-canvas relative`}
    >
      {/* Chat header */}
      <header className="shrink-0 sneha-frost border-b border-[#6D28D9]/10 dark:border-white/10 px-3 sm:px-5 h-16 flex items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {onBack && (
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Back to chats"
              className="min-h-[40px] min-w-[40px] rounded-full bg-[#F2ECFA] dark:bg-white/10 flex items-center justify-center text-[#3B0764] dark:text-white shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </motion.button>
          )}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onOpenProfile(character.id);
            }}
            className="flex items-center gap-3 min-w-0 text-left group"
          >
            <CharacterAvatar character={character} size="md" />
            <div className="min-w-0">
              <h2 className="font-bold text-base leading-tight truncate text-[#14101F] dark:text-white group-hover:text-[#6D28D9] dark:group-hover:text-[#C4B5FD] transition-colors">
                {character.name}
              </h2>
              <p className="text-xs text-[#6D28D9] dark:text-[#B794F4] truncate mt-0.5">
                AI · {relationship?.stage || 'First Meeting'}
                {settings.demoModeOverride || !geminiConfigured ? ' · Demo' : ''}
              </p>
            </div>
          </button>
        </div>

        {/* Header actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onOpenMemory(character.id);
            }}
            title="View memories"
            aria-label="Character memories"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[#F2ECFA] dark:bg-white/10 hover:bg-[#E7DDF8] dark:hover:bg-white/15 flex items-center justify-center text-[#4C1D95] dark:text-[#DDD6FE]"
          >
            <Brain className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onOpenProfile(character.id);
            }}
            title="Character profile & relationship"
            aria-label="Character profile"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[#F2ECFA] dark:bg-white/10 hover:bg-[#E7DDF8] dark:hover:bg-white/15 flex items-center justify-center text-[#4C1D95] dark:text-[#DDD6FE]"
          >
            <Info className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setShowMenu((v) => !v);
            }}
            aria-label="Conversation options"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[#F2ECFA] dark:bg-white/10 hover:bg-[#E7DDF8] dark:hover:bg-white/15 flex items-center justify-center text-[#4C1D95] dark:text-[#DDD6FE]"
          >
            <MoreHorizontal className="w-4 h-4" />
          </motion.button>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -6 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 top-12 w-56 rounded-2xl bg-white dark:bg-[#1A132B] border border-[#6D28D9]/15 dark:border-white/12 shadow-xl p-1.5 z-30"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setShowScenarioCard((v) => !v);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium hover:bg-[#F5F0FC] dark:hover:bg-white/8 flex items-center gap-2.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
                  <span>{showScenarioCard ? 'Hide' : 'Show'} First Meeting Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('warning');
                    clearConversation(character.id);
                    setShowMenu(false);
                    setToastNotice('Conversation restarted from First Meeting');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium hover:bg-[#F5F0FC] dark:hover:bg-white/8 flex items-center gap-2.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
                  <span>Clear Conversation History</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setShowReportModal(true);
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium hover:bg-[#F5F0FC] dark:hover:bg-white/8 flex items-center gap-2.5"
                >
                  <Flag className="w-3.5 h-3.5 text-amber-600" />
                  <span>Report Character</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('warning');
                    blockCharacter(character.id);
                    setShowMenu(false);
                    onBack?.();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2.5"
                >
                  <UserX className="w-3.5 h-3.5" />
                  <span>Block {character.name.split(' ')[0]}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Memory / Relationship Milestone Toast */}
      <AnimatePresence>
        {toastNotice && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute top-[72px] left-1/2 -translate-x-1/2 z-20 max-w-[90%]"
          >
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onOpenMemory(character.id);
              }}
              className="px-4 py-2 rounded-full bg-[#4C1D95] text-white text-xs font-medium shadow-lg shadow-[#4C1D95]/25 flex items-center gap-2 whitespace-nowrap max-w-full truncate"
            >
              <Brain className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{toastNotice}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message Stream */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto sneha-scroll px-3.5 sm:px-6 py-4 space-y-3"
      >
        <div className="max-w-3xl mx-auto space-y-3.5">
          {/* First meeting scene card */}
          {showScenarioCard && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white/92 dark:bg-[#1B142C]/92 border border-[#6D28D9]/12 dark:border-white/10 p-3.5 sm:p-4 shadow-xs flex items-start gap-3.5"
            >
              <CharacterAvatar character={character} size="lg" className="rounded-2xl" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#6D28D9] dark:text-[#B794F4]">
                    {character.firstMeetingScenario.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowScenarioCard(false)}
                    aria-label="Hide scenario card"
                    className="text-[#8B7FA8] hover:text-[#4C1D95] dark:hover:text-white p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-[#433A5C] dark:text-[#D5CEE8] leading-relaxed">
                  {character.firstMeetingScenario.description}
                </p>
                <p className="text-[11px] text-[#7C709B] dark:text-[#988DB5]">
                  {character.firstMeetingScenario.location} · AI-generated dialogue
                </p>
              </div>
            </motion.div>
          )}

          {/* Messages */}
          {messages.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            const nextSame = messages[idx + 1]?.sender === msg.sender;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[84%] sm:max-w-[74%] px-4 py-2.5 shadow-xs ${
                    isUser
                      ? `bg-[#4C1D95] dark:bg-[#6D28D9] text-white ${
                          nextSame ? 'rounded-2xl rounded-br-md' : 'rounded-2xl rounded-br-xs'
                        }`
                      : `bg-white/95 dark:bg-[#1E1633]/95 text-[#14101F] dark:text-[#F4F1FA] border border-[#6D28D9]/8 dark:border-white/8 ${
                          nextSame ? 'rounded-2xl rounded-bl-md' : 'rounded-2xl rounded-bl-xs'
                        }`
                  }`}
                >
                  {msg.isVoiceNote && (
                    <div
                      className={`flex items-center gap-2 pb-1.5 mb-1.5 border-b ${
                        isUser ? 'border-white/15' : 'border-[#6D28D9]/10 dark:border-white/10'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      <div className="flex items-center gap-0.5 flex-1">
                        {[10, 16, 8, 18, 12, 15, 9, 14, 11, 7].map((h, i) => (
                          <span
                            key={i}
                            className={`w-1 rounded-full ${
                              isUser ? 'bg-white/75' : 'bg-[#6D28D9]/60 dark:bg-[#A78BFA]/70'
                            }`}
                            style={{ height: `${h}px` }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] tabular-nums opacity-80">
                        0:{String(msg.voiceDurationSec || 4).padStart(2, '0')}
                      </span>
                    </div>
                  )}

                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>

                  <div
                    className={`mt-1 flex items-center justify-end gap-2 text-[10px] tabular-nums ${
                      isUser ? 'text-white/70' : 'text-[#7C709B] dark:text-[#988DB5]'
                    }`}
                  >
                    {msg.source === 'demo' && <span>Demo reply ·</span>}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="px-4 py-3 rounded-2xl rounded-bl-xs bg-white/95 dark:bg-[#1E1633] border border-[#6D28D9]/10 dark:border-white/10 shadow-xs flex items-center gap-1.5">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.9,
                      delay: dot * 0.16,
                      ease: 'easeInOut',
                    }}
                    className="w-2 h-2 rounded-full bg-[#6D28D9] dark:bg-[#A78BFA]"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Error State with Retry */}
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 p-3.5 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const lastUser = [...messages].reverse().find((m) => m.sender === 'user');
                  if (lastUser) handleSend(lastUser.text, lastUser.isVoiceNote, lastUser.voiceDurationSec || 0, true);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Conversation Starters Row */}
      {!isRecording && starterPrompts.length > 0 && (
        <div className="shrink-0 px-3.5 sm:px-6 pb-2">
          <div className="max-w-3xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
            {starterPrompts.map((prompt) => (
              <motion.button
                key={prompt}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  handleSend(prompt);
                }}
                className="min-h-[34px] px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#1E1633]/85 border border-[#6D28D9]/15 dark:border-white/10 text-xs font-medium text-[#3B0764] dark:text-[#E5DCFA] hover:bg-white dark:hover:bg-[#2A1F47] transition-colors whitespace-nowrap shrink-0"
              >
                {prompt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Emoji Bar Popover */}
      <AnimatePresence>
        {showEmojis && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="shrink-0 px-3.5 sm:px-6 pb-2"
          >
            <div className="max-w-3xl mx-auto rounded-2xl bg-white/95 dark:bg-[#1D1530] border border-[#6D28D9]/15 dark:border-white/10 p-2 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar shadow-md">
              {QUICK_EMOJIS.map((em) => (
                <motion.button
                  key={em}
                  whileTap={{ scale: 0.85 }}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setInputText((prev) => prev + em);
                  }}
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-[#F3EEFC] dark:hover:bg-white/10 text-lg flex items-center justify-center shrink-0"
                >
                  {em}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message composer */}
      <footer className="shrink-0 px-3 sm:px-6 pb-3 pt-1 pb-safe z-10">
        <div className="max-w-3xl mx-auto">
          {isRecording ? (
            <div className="min-h-[54px] px-4 py-2 rounded-full bg-white dark:bg-[#1A132B] border border-[#6D28D9]/35 shadow-md flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => stopVoiceRecording(false)}
                className="min-h-[38px] px-3 rounded-full text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                Cancel
              </button>
              <div className="flex-1 min-w-0 flex items-center justify-center gap-2.5">
                <span className="text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] tabular-nums">
                  Recording 0:{String(recordSeconds).padStart(2, '0')}
                </span>
                {voiceDraft && (
                  <span className="text-xs text-[#5E527C] dark:text-[#B4A9CF] truncate">
                    "{voiceDraft}"
                  </span>
                )}
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => stopVoiceRecording(true)}
                className="min-h-[40px] px-4 rounded-full bg-[#6D28D9] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Send Voice</span>
              </motion.button>
            </div>
          ) : (
            <div className="min-h-[54px] pl-2 pr-1.5 py-1.5 rounded-full bg-white/95 dark:bg-[#191229]/95 border border-[#6D28D9]/15 dark:border-white/12 shadow-md shadow-[#4C1D95]/5 flex items-center gap-1.5">
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  setShowEmojis((v) => !v);
                }}
                aria-label="Insert emoji"
                className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#F3EEFC] dark:hover:bg-white/10 text-[#6E6488] dark:text-[#A99EC7] flex items-center justify-center shrink-0"
              >
                <Smile className="w-5 h-5" />
              </motion.button>

              <input
                type="text"
                maxLength={1500}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Message ${character.name.split(' ')[0]}...`}
                aria-label={`Message ${character.name}`}
                className="flex-1 min-w-0 bg-transparent text-[15px] text-[#14101F] dark:text-white placeholder:text-[#8E83AA] focus:outline-none px-1"
              />

              {inputText.trim() ? (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  disabled={isTyping}
                  onClick={() => handleSend()}
                  aria-label="Send message"
                  className="min-h-[42px] min-w-[42px] rounded-full bg-[#4C1D95] hover:bg-[#6D28D9] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9] text-white flex items-center justify-center shadow-sm transition-colors shrink-0 disabled:opacity-50"
                >
                  <ArrowUp className="w-5 h-5" />
                </motion.button>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={startVoiceRecording}
                  aria-label="Record voice message"
                  className="min-h-[42px] min-w-[42px] rounded-full bg-[#F2ECFA] dark:bg-white/10 hover:bg-[#E7DDF8] dark:hover:bg-white/15 text-[#4C1D95] dark:text-[#DDD6FE] flex items-center justify-center transition-colors shrink-0"
                >
                  <Mic className="w-5 h-5" />
                </motion.button>
              )}
            </div>
          )}
        </div>
      </footer>

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-[#191229] border border-[#6D28D9]/15 dark:border-white/10 p-6 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Report {character.name}</h3>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="p-1.5 rounded-full hover:bg-[#F3EEFC] dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#5E527C] dark:text-[#A99EC7]">
                Let us know if a reply felt off or crossed a line so we can review it.
              </p>
              <textarea
                rows={3}
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Share details..."
                className="w-full p-3.5 rounded-2xl bg-[#F7F5FC] dark:bg-[#221A38] border border-[#6D28D9]/15 dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="min-h-[40px] px-4 rounded-xl text-xs font-medium text-[#5E527C] dark:text-[#B4A9CF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!reportText.trim()) return;
                    triggerHaptic('warning');
                    reportCharacter(character.id, reportText.trim());
                    setReportText('');
                    setShowReportModal(false);
                    setToastNotice('Safety report submitted');
                  }}
                  className="min-h-[40px] px-5 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold"
                >
                  Submit Report
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
