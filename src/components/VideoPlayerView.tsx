/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Track } from '../types';
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Tv2, Subtitles, 
  ChevronRight, ArrowLeft, Upload, Info, Sliders, PlayCircle
} from 'lucide-react';

interface VideoPlayerViewProps {
  track: Track | null;
  onBack: () => void;
  accentClass: string;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onTimeUpdate: () => void;
  onLoadedMetadata: () => void;
  onEnded: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isMini?: boolean;
  onMaximize?: () => void;
}

interface Caption {
  id: number;
  start: number; // seconds
  end: number; // seconds
  text: string;
}

// Preloaded mock SRT English to Vietnamese dialogues for Big Buck Bunny and Elephants Dream
const MOCK_SRT_BUNNY = `
1
00:00:01,000 --> 00:00:06,000
Chào mừng tới Vibe Media Player trên Ubuntu 24.04!

2
00:00:08,000 --> 00:00:13,000
Đang phát phim: Big Buck Bunny của Blender Foundation.

3
00:00:15,000 --> 00:00:22,000
Con thỏ Bunny thức dậy sau một giấc ngủ dài dễ chịu dưới nắng sớm.

4
00:00:24,000 --> 00:00:30,000
Xem kìa! Chú bướm nhỏ xinh tươi vừa đậu lên mũi Bunny kìa!

5
00:00:32,000 --> 00:00:38,000
Nhưng những con sóc bay tinh quái kia bắt đầu nhòm ngó trêu chọc chú.

6
00:00:40,000 --> 00:00:48,000
Chúng ném cả quả sồi trúng đầu chú thỏ mập mạp! Đồ nghịch ngợm!

7
00:00:50,000 --> 00:01:00,000
Bunny tức giận! Cuộc báo thù ngọt ngào và vui nhộn bắt đầu nhen nhóm.
`;

const MOCK_SRT_ELEPHANTS = `
1
00:00:01,000 --> 00:00:07,000
Bắt đầu chiếu phim ngắn: Elephants Dream (Dự án phim nguồn mở thế hệ 1).

2
00:00:09,000 --> 00:00:14,000
Chúng ta đang lạc vào chiều không gian cơ khí kỳ lạ của Proog.

3
00:00:16,000 --> 00:00:22,000
Proog: "Hãy nhìn xem, đây là cấu trúc cơ khí khổng lồ của giấc mơ."

4
00:00:25,000 --> 00:00:32,000
Emo bắt đầu cảm thấy lo ngại và thắc mắc về ý nghĩa thực sự của cỗ máy.
`;

export const VideoPlayerView: React.FC<VideoPlayerViewProps> = ({
  track,
  onBack,
  accentClass,
  videoRef,
  onTimeUpdate,
  onLoadedMetadata,
  onEnded,
  isPlaying,
  onTogglePlay,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
  isMini = false,
  onMaximize
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFullwidth, setIsFullwidth] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [activeCaption, setActiveCaption] = useState<string>('');
  const [srtInput, setSrtInput] = useState<string>('');
  const [showSrtLoader, setShowSrtLoader] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // Load and parse initial captions based on track title
  useEffect(() => {
    const defaultSrt = track?.id === 'video-1' ? MOCK_SRT_BUNNY : MOCK_SRT_ELEPHANTS;
    parseSrtContent(defaultSrt);
  }, [track]);

  // Parse SRT content to a structured list
  const parseSrtContent = (text: string) => {
    try {
      const blocks = text.trim().split(/\r?\n\r?\n/);
      const parsed: Caption[] = [];

      blocks.forEach((block) => {
        const lines = block.split(/\r?\n/);
        if (lines.length >= 3) {
          const id = parseInt(lines[0]);
          const timeLine = lines[1];
          const textLine = lines.slice(2).join('\n');

          const match = timeLine.match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})\s+-->\s+(\d{2}):(\d{2}):(\d{2}),(\d{3})/);
          if (match) {
            const startS = parseInt(match[1]) * 3600 + parseInt(match[2]) * 60 + parseInt(match[3]) + parseInt(match[4]) / 1000;
            const endS = parseInt(match[5]) * 3600 + parseInt(match[6]) * 60 + parseInt(match[7]) + parseInt(match[8]) / 1000;
            parsed.push({
              id,
              start: startS,
              end: endS,
              text: textLine
            });
          }
        }
      });
      setCaptions(parsed);
    } catch (e) {
      console.error('Error parsing SRT:', e);
    }
  };

  // Sync active caption to video currentTime
  useEffect(() => {
    if (!subtitlesEnabled || captions.length === 0) {
      setActiveCaption('');
      return;
    }

    const currentCap = captions.find(c => currentTime >= c.start && currentTime <= c.end);
    setActiveCaption(currentCap ? currentCap.text : '');
  }, [currentTime, captions, subtitlesEnabled]);

  // Track fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  if (!track) {
    return (
      <div className="flex flex-col flex-1 bg-[#1A1A1A] items-center justify-center p-6 text-gray-400">
        <PlayCircle size={48} className="text-neutral-500 mb-2" />
        <p className="text-sm font-mono text-center">Chưa chọn video để trình chiếu. Hãy vào Thư viện và bấm một file video.</p>
      </div>
    );
  }

  // Handle Playback Click
  const togglePlay = onTogglePlay;

  const handleTimeUpdate = onTimeUpdate;

  const handleLoadedMetadata = onLoadedMetadata;

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(parseFloat(e.target.value));
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onVolumeChange(parseFloat(e.target.value));
  };

  const toggleMute = onToggleMute;

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error(err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => console.error(err));
    }
  };

  // HTML5 Picture in Picture Mode
  const togglePictureInPicture = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch (err) {
      alert("Trình duyệt không hỗ trợ chế độ PiP (Picture in Picture) cho canvas hiện tại.");
    }
  };

  // SRT Dialog File Import Click handler
  const handleSrtSumbit = (e: React.FormEvent) => {
    e.preventDefault();
    if (srtInput.trim()) {
      parseSrtContent(srtInput);
      setShowSrtLoader(false);
    }
  };

  // SRT Subtitle Drag and Drop handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.srt')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          parseSrtContent(text);
        }
      };
      reader.readAsText(file);
    } else {
      alert('Vui lòng kéo thả chính xác file phụ đề có đuôi mở rộng .srt!');
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (isMini) {
    return (
      <div 
        ref={containerRef}
        className="fixed bottom-24 right-5 w-80 aspect-video bg-black rounded-lg shadow-2xl border border-neutral-700/50 z-50 overflow-hidden group/mini flex flex-col font-sans"
      >
        <video
          ref={videoRef}
          src={track.url}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onEnded}
          onClick={togglePlay}
          className="w-full h-full object-cover cursor-pointer bg-black"
        />

        {subtitlesEnabled && activeCaption && (
          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-[90%] text-center pointer-events-none select-none z-10">
            <span className="inline-block bg-black/85 px-2 py-0.5 rounded text-[11px] border border-neutral-800 text-yellow-350 font-medium leading-tight">
              {activeCaption}
            </span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 to-black/35 p-2 flex items-center justify-between opacity-0 group-hover/mini:opacity-100 transition-opacity duration-200 z-20">
          <div className="flex items-center gap-2 text-white">
            <button onClick={togglePlay} className="hover:text-[#E95420] transition cursor-pointer">
              {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
            </button>
            <button onClick={toggleMute} className="hover:text-[#E95420] transition cursor-pointer">
              {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
            </button>
            <span className="text-[10px] text-neutral-300 truncate w-32 block font-medium">
              {track.title}
            </span>
          </div>
          <button 
            type="button"
            onClick={onMaximize} 
            className="text-neutral-300 hover:text-white px-2 py-0.5 bg-neutral-900 border border-neutral-850 rounded text-[9px] cursor-pointer flex items-center gap-1 hover:border-neutral-700 transition"
          >
            <Maximize2 size={9} />
            <span>Phóng to</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="video-tab-layout" className="flex-1 flex flex-col bg-[#161616] text-gray-100 p-4 overflow-y-auto">
      
      {/* Back to media button */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded transition cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Quay lại Thư viện</span>
        </button>

        <div className="flex gap-2">
          {/* Broad Screen Width toggle */}
          <button
            onClick={() => setIsFullwidth(!isFullwidth)}
            className={`text-xs px-3 py-1.5 border rounded cursor-pointer transition ${
              isFullwidth 
                ? 'bg-[#E95420]/10 border-[#E95420]/30 text-white' 
                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >
            {isFullwidth ? 'Giao diện Chuẩn' : 'Chiếu Rộng (Fullwidth)'}
          </button>

          {/* Subtitles Manager uploader toggler */}
          <button
            onClick={() => setShowSrtLoader(!showSrtLoader)}
            className="flex items-center gap-1 text-xs px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded text-neutral-300 hover:text-white transition"
          >
            <Upload size={13} />
            <span>Tải phụ đề SRT</span>
          </button>
        </div>
      </div>

      {/* SRT Custom Import Box Panel */}
      {showSrtLoader && (
        <div id="srt-loader-box" className="p-4 bg-neutral-900 border border-neutral-800 rounded-md mb-4 space-y-3 animate-fade-in">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
            <span className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-1">
              <Subtitles size={14} className="text-[#E95420]" />
              TẢI PHỤ ĐỀ TRUYỀN THỦ CÔNG (.SRT)
            </span>
            <button onClick={() => setShowSrtLoader(false)} className="text-neutral-500 hover:text-white text-xs">&times;</button>
          </div>

          <p className="text-[11px] text-neutral-400">
            Kéo thả trực tiếp file phụ đề nguồn `.srt` của bạn vào khung video bên dưới, hoặc dán trực tiếp nội dung chuỗi nội dung SRT vào đây:
          </p>

          <form onSubmit={handleSrtSumbit} className="space-y-2">
            <textarea
              id="srt-content-textarea"
              placeholder={`Vd:\n1\n00:00:02,000 --> 00:00:08,000\nLời đối thoại bằng tiếng Việt...`}
              value={srtInput}
              onChange={(e) => setSrtInput(e.target.value)}
              rows={4}
              className="w-full px-2.5 py-1.5 text-xs bg-[#1E1E1E] border border-neutral-700 rounded text-gray-200 font-mono resize-none focus:outline-none focus:border-[#E95420]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  parseSrtContent(track.id === 'video-1' ? MOCK_SRT_BUNNY : MOCK_SRT_ELEPHANTS);
                  setShowSrtLoader(false);
                }}
                className="px-3 py-1 text-[11px] text-neutral-400 hover:text-white"
              >
                Hoàn tác gốc (Default)
              </button>
              <button
                type="submit"
                className={`px-4 py-1 text-[11px] font-semibold text-white rounded cursor-pointer ${accentClass}`}
              >
                Ghi nhớ phụ đề
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Video Screen Container */}
      <div 
        ref={containerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative bg-black rounded-lg overflow-hidden border border-neutral-800 transition-all flex flex-col group ${
          isFullwidth ? 'w-full aspect-video h-[500px]' : 'mx-auto w-full max-w-4xl aspect-video'
        } ${dragOver ? 'ring-2 ring-dashed ring-[#E95420]' : ''}`}
      >
        {/* Absolute Video HTML5 Element */}
        <video
          ref={videoRef}
          src={track.url}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onEnded}
          onClick={togglePlay}
          className="w-full h-full object-contain cursor-pointer"
        />

        {/* Drag and Drop Cover Overlay helper */}
        {dragOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center text-gray-200 backdrop-blur-xs pointer-events-none">
            <Upload size={36} className="text-[#E95420] mb-2 animate-bounce" />
            <p className="text-sm font-semibold">Thả file `.srt` vào đây để tải phụ đề!</p>
            <p className="text-xs text-neutral-500 font-mono mt-1">Đuôi mở rộng tương thích: SubRip (.srt)</p>
          </div>
        )}

        {/* Live Subtitles overlay captions panel */}
        {subtitlesEnabled && activeCaption && (
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4 text-center pointer-events-none select-none animate-fade-in">
            <span className="inline-block bg-black/75 px-4 py-2 rounded text-sm md:text-base border border-neutral-800 text-yellow-350 leading-relaxed font-sans z-10 font-medium">
              {activeCaption}
            </span>
          </div>
        )}

        {/* System controls layout, showing on hover */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
          
          {/* Sliders Seekbar */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-neutral-300">{formatTime(currentTime)}</span>
            <input
              id="video-seekbar"
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleProgressChange}
              className="flex-1 h-1 bg-neutral-800 rounded appearance-none cursor-pointer accent-[#E95420]"
              style={{
                background: `linear-gradient(to right, #E95420 ${(currentTime / (duration || 100)) * 100}%, #333333 ${(currentTime / (duration || 100)) * 100}%)`
              }}
            />
            <span className="text-[10px] font-mono text-neutral-300">{formatTime(duration)}</span>
          </div>

          <div className="flex items-center justify-between font-sans">
            <div className="flex items-center gap-4">
              {/* Play / pause */}
              <button onClick={togglePlay} className="text-white hover:text-[#E95420] transition">
                {isPlaying ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />}
              </button>

              {/* Volume */}
              <div className="flex items-center gap-1.5 group/vol">
                <button onClick={toggleMute} className="text-white hover:text-[#E95420] transition">
                  {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-14 md:w-18 h-1 bg-neutral-800 accent-[#E95420] rounded-sm appearance-none cursor-pointer"
                />
              </div>

              {/* Audio information path display */}
              <span className="text-[10px] font-mono text-neutral-400 hidden md:inline truncate max-w-sm">
                Ubuntu Path: {track.path}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Subs toggler */}
              <button 
                onClick={() => setSubtitlesEnabled(!subtitlesEnabled)} 
                className={`transition ${subtitlesEnabled ? 'text-yellow-405' : 'text-neutral-500 hover:text-white'}`}
                title={subtitlesEnabled ? "Tắt phụ đề" : "Bật phụ đề"}
              >
                <Subtitles size={15} />
              </button>

              {/* Picture-in-picture mode */}
              <button 
                onClick={togglePictureInPicture} 
                className="text-neutral-300 hover:text-white transition"
                title="Thu nhỏ nổi Picture-in-Picture"
              >
                <Tv2 size={15} />
              </button>

              {/* Fullscreen */}
              <button 
                onClick={toggleFullscreen} 
                className="text-neutral-300 hover:text-white transition"
                title={isFullscreen ? "Đóng Fullscreen" : "Mở Fullscreen"}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Technical details container */}
      <div className="mx-auto w-full max-w-4xl mt-5 bg-[#202020] p-4 rounded-md border border-neutral-800 flex gap-4">
        <img
          src={track.coverUrl}
          alt=""
          className="w-24 h-24 object-cover rounded shadow border border-neutral-700 referrer-policy='no-referrer'"
        />
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white truncate">{track.title}</h3>
            <span className="text-[10px] bg-[#E95420]/10 text-[#E95420] font-mono px-2 py-0.5 rounded border border-[#E95420]/25 uppercase font-bold">
              {track.genre}
            </span>
          </div>
          <p className="text-xs text-neutral-400">Bởi: {track.artist} &middot; Phát hành: {track.year}</p>
          <p className="text-xs text-neutral-500 font-mono">Dung lượng: {track.fileSize} | Tốc độ truyền tải: {track.bitrate}</p>
          <p className="text-xs mt-3 leading-relaxed text-neutral-300 bg-neutral-900/40 p-2.5 rounded border border-neutral-800">
            {track.lyrics?.substring(0, 180)}...
          </p>
        </div>
      </div>
    </div>
  );
};
