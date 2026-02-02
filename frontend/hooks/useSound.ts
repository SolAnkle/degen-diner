'use client';

import { useCallback, useEffect, useRef } from 'react';

// Sound URLs - using free sound effects
const SOUNDS = {
  coin: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
  click: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  upgrade: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
  cooking: 'https://assets.mixkit.co/active_storage/sfx/2783/2783-preview.mp3',
  error: 'https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3',
  whoosh: 'https://assets.mixkit.co/active_storage/sfx/2574/2574-preview.mp3',
  pop: 'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3',
};

type SoundName = keyof typeof SOUNDS;

export function useSound() {
  const audioCache = useRef<Map<string, HTMLAudioElement>>(new Map());
  const enabled = useRef(true);

  // Preload sounds
  useEffect(() => {
    if (typeof window === 'undefined') return;

    Object.entries(SOUNDS).forEach(([name, url]) => {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = 0.3;
      audioCache.current.set(name, audio);
    });

    // Check localStorage for sound preference
    const soundEnabled = localStorage.getItem('degen_diner_sound');
    enabled.current = soundEnabled !== 'false';
  }, []);

  const play = useCallback((sound: SoundName, volume = 0.3) => {
    if (!enabled.current || typeof window === 'undefined') return;

    const audio = audioCache.current.get(sound);
    if (audio) {
      audio.currentTime = 0;
      audio.volume = volume;
      audio.play().catch(() => {});
    }
  }, []);

  const toggle = useCallback(() => {
    enabled.current = !enabled.current;
    localStorage.setItem('degen_diner_sound', String(enabled.current));
    return enabled.current;
  }, []);

  const isEnabled = useCallback(() => enabled.current, []);

  return { play, toggle, isEnabled };
}
