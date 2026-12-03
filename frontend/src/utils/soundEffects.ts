import { db } from '../mockFirebase';

export type SoundEffectId = 'focusComplete' | 'breakEnd' | 'taskComplete';

export interface PlaySoundOptions {
  /** Override persisted mute toggle (unused unless explicitly previewing). */
  enabledOverride?: boolean;
  /** Override persisted volume (0..1), e.g., live slider value in Settings. */
  volumeOverride?: number;
  /** Minimum ms between consecutive triggers of the same sound ID. */
  cooldownMs?: number;
}

const SOUND_PATHS: Record<SoundEffectId, string> = {
  focusComplete: '/sounds/focus-complete.wav',
  breakEnd: '/sounds/break-end.wav',
  taskComplete: '/sounds/task-complete.wav',
};

const DEFAULT_COOLDOWN_MS = 180;

let hasUserInteracted = false;
let hasPreloaded = false;
const audioCache: Partial<Record<SoundEffectId, HTMLAudioElement>> = {};
const lastPlayedAt: Partial<Record<SoundEffectId, number>> = {};

function getAudioElement(id: SoundEffectId): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  let audio = audioCache[id];
  if (!audio) {
    audio = new Audio(SOUND_PATHS[id]);
    audio.preload = 'auto';
    audioCache[id] = audio;
  }
  return audio;
}

function preloadAllSounds(): void {
  if (hasPreloaded) return;
  hasPreloaded = true;
  (Object.keys(SOUND_PATHS) as SoundEffectId[]).forEach((id) => {
    const audio = getAudioElement(id);
    if (audio) {
      audio.load();
    }
  });
}

/**
 * Records that the user has interacted with the page so future timer/task sounds
 * satisfy browser autoplay policies. Safe to call multiple times.
 */
export function unlockSoundAudio(): void {
  if (hasUserInteracted) return;
  hasUserInteracted = true;
  preloadAllSounds();
}

export function hasAudioInteraction(): boolean {
  return hasUserInteracted;
}

/**
 * Attaches global user-gesture listeners to unlock audio once on first interaction.
 * Returns a cleanup handler for React effect teardown.
 */
export function initAudioInteractionTracker(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart', 'click'];
  const handleInteraction = () => {
    unlockSoundAudio();
    events.forEach((evt) => window.removeEventListener(evt, handleInteraction, true));
  };

  if (!hasUserInteracted) {
    events.forEach((evt) =>
      window.addEventListener(evt, handleInteraction, { capture: true, passive: true })
    );
  }

  return () => {
    events.forEach((evt) => window.removeEventListener(evt, handleInteraction, true));
  };
}

/**
 * Plays a gentle local audio cue when enabled, unlocked by user interaction,
 * and outside cooldown. Never throws or produces unhandled promise rejections.
 */
export function playSound(id: SoundEffectId, options: PlaySoundOptions = {}): boolean {
  if (!hasUserInteracted) {
    return false;
  }

  const settings = db.getSettings();
  const isEnabled = options.enabledOverride ?? settings.soundEnabled;
  const rawVolume = options.volumeOverride ?? settings.soundVolume;
  const volume = Math.min(1, Math.max(0, Number.isFinite(rawVolume) ? rawVolume : 0.65));

  if (!isEnabled || volume <= 0) {
    return false;
  }

  const cooldown = options.cooldownMs ?? DEFAULT_COOLDOWN_MS;
  const now = Date.now();
  const prev = lastPlayedAt[id] ?? 0;
  if (now - prev < cooldown) {
    return false;
  }

  const audio = getAudioElement(id);
  if (!audio) {
    return false;
  }

  lastPlayedAt[id] = now;

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.volume = volume;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay / interrupted playback errors cleanly
      });
    }
    return true;
  } catch {
    return false;
  }
}
