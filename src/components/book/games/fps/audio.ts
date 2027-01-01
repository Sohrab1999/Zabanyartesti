"use client";

/**
 * بشکه صوتی بازی شوتر — اتصال و صادرات مجدد ماژول‌های صوتی تفکیک‌شده
 * حفظ ۱۰۰٪ سازگاری رو به عقب برای تمام کامپوننت‌ها و هوک‌های بازی
 */

export {
  clearNoiseBufferCache,
  computeStereoPan,
  connectWithPan,
  disposeAudioCtx,
  fillNoiseChannelData,
  getAudioCtx,
  getConnectedGamepadFlag,
  getNoiseBufferCacheSize,
  getOrCreateNoiseBuffer,
  haptic,
  playScopeToggleSound,
  playTacticalAnnouncer,
  setConnectedGamepadFlag,
  speakText,
} from "./audio-core";

export {
  MAP_GUN,
  WEAPON_GUN,
  playGunshot,
  playReloadSound,
} from "./audio-weapons";

export {
  playBossCue,
  playCageCue,
  playCryoSound,
  playDashSound,
  playEmpSound,
  playEnemyCue,
  playHeadshotChime,
  playPickupSound,
  playSlideSound,
  playTeleportSound,
} from "./audio-combat";

export {
  getOrCreateSynthMasterBus,
  stopAdaptiveMusic,
  syncAdaptiveMusic,
} from "./audio-music";
