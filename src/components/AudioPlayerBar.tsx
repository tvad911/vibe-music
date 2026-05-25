/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState } from 'react';
import { Track } from '../types';
import { 
  Play, Pause, SkipForward, SkipBack, Shuffle, Repeat, Repeat1, Volume2, VolumeX, 
  SlidersHorizontal, AlignLeft, ListMusic, ChevronUp, ChevronDown, Check, RefreshCw
} from 'lucide-react';

interface AudioPlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  shuffle: boolean;
  onToggleShuffle: () => void;
  repeatMode: 'none' | 'all' | 'one';
  onToggleRepeat: () => void;
  onTriggerEQ: () => void;
  accentClass: string;
  accentHex: string;
  queue: Track[];
  onToggleQueueSidebar: () => void;
  isQueueSidebarOpen: boolean;
  onToggleLyricsSidebar: () => void;
  isLyricsSidebarOpen: boolean;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
  shuffle,
  onToggleShuffle,
  repeatMode,
  onToggleRepeat,
  onTriggerEQ,
  accentClass,
  accentHex,
  queue,
  onToggleQueueSidebar,
  isQueueSidebarOpen,
  onToggleLyricsSidebar,
  isLyricsSidebarOpen
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundwaveAnimationRef = useRef<number | null>(null);

  // Soundwave dynamic Canvas visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const barCount = 18;
      const barWidth = 3;
      const gap = 2;

      ctx.fillStyle = isPlaying ? accentHex : '#404040';

      for (let i = 0; i < barCount; i++) {
        // Calculate bouncy values. If playing, generate sine patterns. If paused, make flat noise.
        let amplitude = 0.1;
        if (isPlaying) {
          amplitude = Math.abs(Math.sin(phase + i * 0.4) * 0.7) + (Math.sin(phase * 1.5 + i * 0.2) * 0.2) + 0.15;
          amplitude = Math.min(Math.max(amplitude, 0.1), 1.0);
        } else {
          amplitude = 0.08 + (Math.sin(i * 0.3) * 0.03); // calm flat lines when paused
        }

        const barHeight = amplitude * height;
        const x = i * (barWidth + gap) + gap;
        const y = height - barHeight;

        // Draw rounded top rects
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 1.5);
        ctx.fill();
      }

      phase += isPlaying ? 0.08 : 0.005;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, accentHex]);

  if (!currentTrack) return null;

  // Formatting time
  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Synchronized Lyrics Parsers
  const parseLyrics = (lyricsText?: string) => {
    if (!lyricsText) return [];
    
    // Line breaks
    const lines = lyricsText.split('\n');
    const lyricsList: Array<{ time: number; text: string }> = [];

    lines.forEach(line => {
      const match = line.match(/^\[(\d{2}):(\d{2})\](.*)/);
      if (match) {
        const mins = parseInt(match[1]);
        const secs = parseInt(match[2]);
        const text = match[3].trim();
        lyricsList.push({
          time: mins * 60 + secs,
          text
        });
      } else if (line.trim()) {
        lyricsList.push({
          time: -1,
          text: line.trim()
        });
      }
    });

    return lyricsList;
  };

  const lyricsArray = parseLyrics(currentTrack.lyrics);

  // Active Lyric tracker
  const getActiveLyricIndex = () => {
    if (lyricsArray.length === 0) return -1;
    let activeIndex = -1;
    for (let i = 0; i < lyricsArray.length; i++) {
      if (lyricsArray[i].time !== -1 && currentTime >= lyricsArray[i].time) {
        activeIndex = i;
      }
    }
    return activeIndex;
  };

  const activeLyricIndex = getActiveLyricIndex();

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(parseFloat(e.target.value));
  };

  return (
    <div id="audio-player-control-bar" className="fixed bottom-0 left-0 right-0 z-40 bg-[#0F0F12]/95 backdrop-blur-md border-t border-white/5 text-slate-100 flex flex-col px-8 py-3 select-none">
      
      {/* 1. Progress Bar scrubbing track */}
      <div className="w-full flex items-center gap-3 group mb-1.5 px-2">
        <span className="text-[10px] font-mono text-neutral-400 w-8 text-right">{formatTime(currentTime)}</span>
        <div className="flex-1 relative flex items-center">
          <input
            id="audio-scrubber"
            type="range"
            min="0"
            max={duration || 100}
            value={currentTime}
            onChange={handleProgressChange}
            className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#E95420] hover:h-1.5 transition-all outline-none"
            style={{
              background: `linear-gradient(to right, ${accentHex} ${
                (currentTime / (duration || 100)) * 100
              }%, #404040 ${(currentTime / (duration || 100)) * 100}%)`
            }}
          />
        </div>
        <span className="text-[10px] font-mono text-neutral-400 w-8">{formatTime(duration)}</span>
      </div>

      {/* 2. Main Controls Bar (Audio metadata + Actions + Side panels) */}
      <div className="flex items-center justify-between w-full h-14">
        
        {/* Left Side: Playing Song info and Animated Soundwave */}
        <div className="flex items-center gap-3 w-1/3 min-w-0">
          <img
            id="player-current-cover"
            src={currentTrack.coverUrl}
            alt={currentTrack.title}
            className={`w-11 h-11 object-cover rounded shadow border border-neutral-800 flex-shrink-0 referrer-policy='no-referrer' ${isPlaying ? 'animate-pulse' : ''}`}
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-semibold text-white truncate hover:underline cursor-pointer" title={currentTrack.title}>
              {currentTrack.title}
            </h4>
            <p className="text-[10px] text-neutral-400 truncate mt-0.5">{currentTrack.artist}</p>
          </div>

          {/* Soundwave canvas indicator */}
          <div className="hidden sm:flex items-end h-8 w-24 bg-[#121212] px-1 border border-neutral-800/80 rounded py-0.5" title={isPlaying ? "Phát sóng âm nhạc..." : "Đang tạm dừng"}>
            <canvas ref={canvasRef} width="92" height="24" className="w-full h-full" />
          </div>
        </div>

        {/* Center: Controls Buttons */}
        <div className="flex flex-col items-center justify-center w-1/3">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Shuffle button */}
            <button
              id="player-shuffle-btn"
              onClick={onToggleShuffle}
              className={`p-1.5 rounded-full transition ${
                shuffle 
                  ? 'text-white bg-[#E95420]/10 border border-[#E95420]/30' 
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
              title="Phát ngẫu nhiên (Shuffle)"
            >
              <Shuffle size={13} />
            </button>

            {/* Back button */}
            <button
              id="player-prev-btn"
              onClick={onPrev}
              className="p-1.5 text-neutral-400 hover:text-white rounded-full hover:bg-neutral-800 transition"
              title="Bài trước đó (Previous)"
            >
              <SkipBack size={16} />
            </button>

            {/* Main Play/Pause */}
            <button
              id="player-play-toggle"
              onClick={onTogglePlay}
              className={`p-3 rounded-full text-white shadow-md hover:scale-105 transition-all border border-transparent cursor-pointer ${accentClass}`}
              title={isPlaying ? "Tạm dừng (Pause)" : "Phát bài này (Play)"}
            >
              {isPlaying ? <Pause size={18} fill="white" /> : <Play size={18} fill="white" className="ml-0.5" />}
            </button>

            {/* Next button */}
            <button
              id="player-next-btn"
              onClick={onNext}
              className="p-1.5 text-neutral-400 hover:text-white rounded-full hover:bg-neutral-800 transition"
              title="Bài tiếp theo (Next)"
            >
              <SkipForward size={16} />
            </button>

            {/* Repeat button */}
            <button
              id="player-repeat-btn"
              onClick={onToggleRepeat}
              className={`p-1.5 rounded-full transition ${
                repeatMode !== 'none' 
                  ? 'text-white bg-[#E95420]/10 border border-[#E95420]/30' 
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
              title={`Lặp lại (Repeat): ${repeatMode === 'one' ? 'Bài hiện tại' : repeatMode === 'all' ? 'Toàn bộ danh sách' : 'Tắt'}`}
            >
              {repeatMode === 'one' ? <Repeat1 size={13} className="text-[#E95420]" /> : <Repeat size={13} />}
            </button>
          </div>
        </div>

        {/* Right Side: Features and Audio controls */}
        <div className="flex items-center justify-end gap-3.5 w-1/3">
          {/* EQ slider modal toggle */}
          <button
            id="player-eq-trigger"
            onClick={onTriggerEQ}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition"
            title="Bộ chỉnh âm EQ (Equalizer)"
          >
            <SlidersHorizontal size={14} />
          </button>

          {/* Sync Lyrics button */}
          <button
            id="player-lyrics-trigger"
            onClick={onToggleLyricsSidebar}
            className={`p-2 rounded transition flex items-center gap-1 ${
              isLyricsSidebarOpen ? 'text-white bg-neutral-800 border border-neutral-700' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="Xem lời bài hát (Lyrics)"
          >
            <AlignLeft size={14} />
            <span className="hidden md:inline text-[10px] font-semibold font-mono">LYRICS</span>
          </button>

          {/* Up Next Queue list */}
          <button
            id="player-queue-trigger"
            onClick={onToggleQueueSidebar}
            className={`p-2 rounded transition flex items-center gap-1 ${
              isQueueSidebarOpen ? 'text-white bg-neutral-800 border border-neutral-700' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="Hàng đợi phát nhạc (Queue / Up Next)"
          >
            <ListMusic size={14} />
            <span className="hidden md:inline text-[10px] font-semibold font-mono">
              QUEUE ({queue.length})
            </span>
          </button>

          {/* Volume bars container */}
          <div className="hidden sm:flex items-center gap-2 border-l border-neutral-800 pl-3">
            <button
              id="player-mute-toggle"
              onClick={onToggleMute}
              className="text-neutral-400 hover:text-white transition"
              title={isMuted ? "Bật âm thanh (Unmute)" : "Tắt âm thanh (Mute)"}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <input
              id="player-volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-16 md:w-20 h-1 bg-neutral-700 accent-[#E95420] rounded-sm appearance-none cursor-pointer hover:h-1.5 transition-all outline-none"
              style={{
                background: `linear-gradient(to right, ${accentHex} ${
                  (isMuted ? 0 : volume) * 100
                }%, #404040 ${(isMuted ? 0 : volume) * 100}%)`
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
