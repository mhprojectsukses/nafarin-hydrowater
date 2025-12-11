// Notification sound utilities using Web Audio API

export interface SoundSettings {
  newOrderSound: string;
  completedOrderSound: string;
  soundEnabled: boolean;
  volume: number;
  customNewOrderSound?: string;
  customCompletedOrderSound?: string;
}

export const defaultSoundSettings: SoundSettings = {
  newOrderSound: 'chime',
  completedOrderSound: 'success',
  soundEnabled: true,
  volume: 0.7,
};

// Sound presets using Web Audio API
const soundPresets = {
  chime: {
    frequencies: [523.25, 659.25, 783.99], // C5, E5, G5
    duration: 0.15,
    type: 'sine' as OscillatorType,
  },
  bell: {
    frequencies: [880, 1108.73, 1318.51], // A5, C#6, E6
    duration: 0.2,
    type: 'sine' as OscillatorType,
  },
  ding: {
    frequencies: [1046.5], // C6
    duration: 0.3,
    type: 'sine' as OscillatorType,
  },
  success: {
    frequencies: [523.25, 659.25, 783.99, 1046.5], // C5, E5, G5, C6
    duration: 0.12,
    type: 'sine' as OscillatorType,
  },
  notification: {
    frequencies: [440, 554.37, 659.25], // A4, C#5, E5
    duration: 0.18,
    type: 'triangle' as OscillatorType,
  },
  alert: {
    frequencies: [587.33, 783.99], // D5, G5
    duration: 0.25,
    type: 'square' as OscillatorType,
  },
  pop: {
    frequencies: [1318.51, 1567.98], // E6, G6
    duration: 0.08,
    type: 'sine' as OscillatorType,
  },
  complete: {
    frequencies: [392, 493.88, 587.33, 783.99], // G4, B4, D5, G5
    duration: 0.15,
    type: 'sine' as OscillatorType,
  },
};

export const soundOptions = [
  { id: 'chime', name: 'Chime', description: 'Nada lembut' },
  { id: 'bell', name: 'Bell', description: 'Suara lonceng' },
  { id: 'ding', name: 'Ding', description: 'Nada singkat' },
  { id: 'success', name: 'Success', description: 'Nada sukses' },
  { id: 'notification', name: 'Notification', description: 'Nada notifikasi' },
  { id: 'alert', name: 'Alert', description: 'Nada peringatan' },
  { id: 'pop', name: 'Pop', description: 'Nada pop' },
  { id: 'complete', name: 'Complete', description: 'Nada selesai' },
];

let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

export const playSound = (soundId: string, volume: number = 0.7, customAudioData?: string): void => {
  try {
    // If custom audio data is provided, play it
    if (customAudioData && customAudioData.startsWith('data:audio')) {
      const audio = new Audio(customAudioData);
      audio.volume = volume;
      audio.play().catch(err => console.error('Error playing custom sound:', err));
      return;
    }

    const ctx = getAudioContext();
    const preset = soundPresets[soundId as keyof typeof soundPresets];
    
    if (!preset) return;

    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);
    gainNode.gain.setValueAtTime(volume * 0.3, ctx.currentTime);

    preset.frequencies.forEach((freq, index) => {
      const oscillator = ctx.createOscillator();
      const noteGain = ctx.createGain();
      
      oscillator.type = preset.type;
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime);
      
      noteGain.gain.setValueAtTime(volume * 0.3, ctx.currentTime + index * preset.duration);
      noteGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + index * preset.duration + preset.duration * 2);
      
      oscillator.connect(noteGain);
      noteGain.connect(ctx.destination);
      
      oscillator.start(ctx.currentTime + index * preset.duration);
      oscillator.stop(ctx.currentTime + index * preset.duration + preset.duration * 3);
    });
  } catch (error) {
    console.error('Error playing sound:', error);
  }
};

export const getSoundSettings = (): SoundSettings => {
  const stored = localStorage.getItem('soundSettings');
  if (stored) {
    return JSON.parse(stored);
  }
  return defaultSoundSettings;
};

export const saveSoundSettings = (settings: SoundSettings): void => {
  localStorage.setItem('soundSettings', JSON.stringify(settings));
};

export const playNewOrderSound = (): void => {
  const settings = getSoundSettings();
  if (settings.soundEnabled) {
    playSound(settings.newOrderSound, settings.volume, settings.customNewOrderSound);
  }
};

export const playCompletedOrderSound = (): void => {
  const settings = getSoundSettings();
  if (settings.soundEnabled) {
    playSound(settings.completedOrderSound, settings.volume, settings.customCompletedOrderSound);
  }
};
