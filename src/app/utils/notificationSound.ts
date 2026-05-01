/**
 * Notification sound utility
 * Provides notification sound playing functionality with proper error handling
 */

// Path to the custom notification sound
const NOTIFICATION_SOUND_PATH = '/sounds/notification.mp3';

let audioContext: AudioContext | null = null;
let lastPlayTime = 0;

/**
 * Initialize audio context (needed for Web Audio API)
 */
export function initAudioContext() {
  if (typeof window === 'undefined' || audioContext) return;
  
  try {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioContext = new AudioContextClass();
    }
  } catch (e) {
    console.debug('AudioContext not available');
  }
}

/**
 * Play notification sound
 * @param soundType - Type of sound to play (for backward compatibility, all use the same file)
 * @param volume - Volume level (0-1, default 0.5)
 */
export function playNotificationSound(_soundType: 'default' | 'reminder' | 'success' | 'alert' = 'default', volume: number = 0.5) {
  if (typeof window === 'undefined') return;

  // Debounce: don't play sounds more than once per 500ms
  const now = Date.now();
  if (now - lastPlayTime < 500) return;
  lastPlayTime = now;

  try {
    const audio = new Audio(NOTIFICATION_SOUND_PATH);
    audio.volume = Math.max(0, Math.min(1, volume));
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.debug('Audio playback failed:', error);
      });
    }
  } catch (error) {
    console.debug('Failed to play notification sound:', error);
  }
}

/**
 * Enable audio context after user interaction (required by browsers)
 */
export function enableAudioContext() {
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume().catch(error => {
      console.debug('Failed to resume audio context:', error);
    });
  }
}

/**
 * Stop all currently playing sounds
 */
export function stopAllSounds() {
  // Not strictly needed for simple Audio objects, but kept for API compatibility
  if (audioContext && audioContext.state === 'running') {
    audioContext.suspend().catch(error => {
      console.debug('Failed to suspend audio context:', error);
    });
  }
}

