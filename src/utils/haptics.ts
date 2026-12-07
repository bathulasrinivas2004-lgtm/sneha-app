export type HapticStyle =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'selection'
  | 'success'
  | 'warning'
  | 'messageSent'
  | 'messageReceived';

interface FeedbackPrefs {
  hapticsEnabled: boolean;
  soundEnabled: boolean;
}

let prefs: FeedbackPrefs = {
  hapticsEnabled: true,
  soundEnabled: true,
};

let audioCtx: AudioContext | null = null;

export function setFeedbackPreferences(next: Partial<FeedbackPrefs>) {
  prefs = { ...prefs, ...next };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTactileTone(style: HapticStyle) {
  if (!prefs.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (style) {
      case 'selection':
      case 'light': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.022);
        gain.gain.setValueAtTime(0.032, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
        osc.start(now);
        osc.stop(now + 0.028);
        break;
      }
      case 'medium':
      case 'heavy': {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(style === 'heavy' ? 420 : 640, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.038);
        gain.gain.setValueAtTime(style === 'heavy' ? 0.055 : 0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
        osc.start(now);
        osc.stop(now + 0.045);
        break;
      }
      case 'messageSent': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.055);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
        osc.start(now);
        osc.stop(now + 0.072);
        break;
      }
      case 'messageReceived': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.setValueAtTime(780, now + 0.045);
        gain.gain.setValueAtTime(0.038, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case 'success': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(783.99, now + 0.06);
        gain.gain.setValueAtTime(0.042, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
        break;
      }
      case 'warning': {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
        break;
      }
    }
  } catch {
    // Ignore autoplay/audio-context restrictions
  }
}

const VIBRATION_PATTERNS: Record<HapticStyle, number | number[]> = {
  light: 8,
  selection: 6,
  medium: 14,
  heavy: 24,
  success: [10, 35, 16],
  warning: [18, 40, 18],
  messageSent: 12,
  messageReceived: [8, 28, 10],
};

export function triggerHaptic(style: HapticStyle = 'light') {
  if (prefs.hapticsEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(VIBRATION_PATTERNS[style]);
    } catch {
      // Ignore environments without vibration support
    }
  }
  playTactileTone(style);
}
