import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music, Disc } from 'lucide-react';

// BGM Source: Smooth Jazz (Royalty Free)
const BGM_URL = "https://cdn.pixabay.com/download/audio/2022/02/10/audio_fc8c859d3d.mp3?filename=smooth-jazz-elevator-music-10842.mp3";

// SFX Source: Short Pop/Click Sound (Base64 for instant loading)
const CLICK_SFX = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; // Dummy empty fall back, real one below
const REAL_CLICK_SFX = "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3"; // Soft Pop Sound

export const AudioControl: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.4); // Default 40%
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const sfxRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Audio
  useEffect(() => {
    bgmRef.current = new Audio(BGM_URL);
    bgmRef.current.loop = true;
    bgmRef.current.volume = volume;

    sfxRef.current = new Audio(REAL_CLICK_SFX);
    sfxRef.current.volume = Math.min(volume + 0.2, 1); // SFX slightly louder

    return () => {
      if (bgmRef.current) {
        bgmRef.current.pause();
        bgmRef.current = null;
      }
    };
  }, []);

  // Handle Volume Changes
  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = isMuted ? 0 : volume;
    }
    if (sfxRef.current) {
        sfxRef.current.volume = isMuted ? 0 : Math.min(volume + 0.2, 1);
    }
  }, [volume, isMuted]);

  // Handle Play/Pause
  useEffect(() => {
    if (bgmRef.current) {
      if (isPlaying && !isMuted) {
        // Promise handling for browser autoplay policy
        const playPromise = bgmRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Autoplay prevented, waiting for interaction.");
                setIsPlaying(false);
            });
        }
      } else {
        bgmRef.current.pause();
      }
    }
  }, [isPlaying, isMuted]);

  // Global Click Listener for SFX
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      // First interaction logic to start BGM
      if (!hasInteracted) {
        setHasInteracted(true);
        if (!isMuted) setIsPlaying(true);
      }

      // Check if target is a button, link, or interactive element
      const target = e.target as HTMLElement;
      const clickable = target.closest('button, a, [role="button"], input[type="submit"], input[type="button"]');

      if (clickable && sfxRef.current && !isMuted) {
        // Clone node or reset time to play rapidly overlapping sounds
        const soundClone = sfxRef.current.cloneNode() as HTMLAudioElement;
        soundClone.volume = sfxRef.current.volume;
        soundClone.play().catch(() => {});
      }
    };

    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [hasInteracted, isMuted]);

  const toggleMute = () => {
    if (isMuted) {
        setIsMuted(false);
        setIsPlaying(true);
    } else {
        setIsMuted(true);
        setIsPlaying(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 group">
      
      {/* Expanded Controls */}
      <div className={`bg-black/80 backdrop-blur-md border border-neutral-700 p-4 rounded-2xl shadow-2xl mb-2 transition-all duration-300 origin-bottom-right ${isExpanded ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        <div className="flex flex-col gap-3 min-w-[150px]">
            <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase tracking-wider">
                <Disc size={14} className={isPlaying ? "animate-spin" : ""} />
                <span>Lounge Jazz</span>
            </div>
            
            <div className="h-px bg-neutral-700 w-full" />
            
            <div className="flex items-center gap-3">
                {volume === 0 || isMuted ? <VolumeX size={16} className="text-neutral-500" /> : <Volume2 size={16} className="text-white" />}
                <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.05" 
                    value={volume}
                    onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setVolume(val);
                        if (val > 0) setIsMuted(false);
                    }}
                    className="w-full h-1 bg-neutral-600 rounded-lg appearance-none cursor-pointer accent-white hover:accent-neutral-200"
                />
            </div>
            <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
                <span>0%</span>
                <span>{(volume * 100).toFixed(0)}%</span>
            </div>
        </div>
      </div>

      {/* Floating Button */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg border transition-all duration-300 ${
            isPlaying 
            ? 'bg-white text-black border-white hover:scale-110 shadow-[0_0_15px_rgba(255,255,255,0.4)]' 
            : 'bg-neutral-900 text-neutral-500 border-neutral-700 hover:text-white'
        }`}
        title="音樂控制中心"
      >
        {isMuted ? (
            <VolumeX size={20} />
        ) : (
            <div className="relative">
                <Music size={20} />
                {isPlaying && (
                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                )}
            </div>
        )}
      </button>

      {/* Tooltip hint for first time */}
      {!hasInteracted && !isPlaying && (
          <div className="absolute right-14 top-2 bg-white text-black text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap animate-bounce shadow-lg">
             點擊任意處播放音樂 🎵
             <div className="absolute right-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-white rotate-45"></div>
          </div>
      )}

    </div>
  );
};