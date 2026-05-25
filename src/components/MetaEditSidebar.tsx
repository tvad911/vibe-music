/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Track, Playlist, Album } from '../types';
import { 
  X, Save, FileEdit, HardDrive, Hash, Heart, Play, FolderPlus, Plus, 
  ListMusic, Trash2, AlignLeft, ChevronRight } from 'lucide-react';

interface MetaEditSidebarProps {
  track: Track | null;
  playlists: Playlist[];
  albums: Album[];
  onClose: () => void;
  onUpdateTrack: (updatedTrack: Track) => void;
  onPlayTrack: (track: Track) => void;
  onAddToPlaylist: (trackId: string, playlistId: string) => void;
  onCreatePlaylistTrigger: () => void;
  accentClass: string;
  themeMode?: 'light' | 'dark';

  // Play Queue specific controls
  queue: Track[];
  onPlayQueueTrack: (index: number) => void;
  onRemoveFromQueue: (index: number) => void;
  onClearQueue: () => void;
  currentQueueIndex: number;
  initialTab?: 'details' | 'queue' | 'lyrics';
  currentTime?: number;
}

export const MetaEditSidebar: React.FC<MetaEditSidebarProps> = ({
  track,
  playlists,
  albums,
  onClose,
  onUpdateTrack,
  onPlayTrack,
  onAddToPlaylist,
  onCreatePlaylistTrigger,
  accentClass,
  themeMode = 'dark',
  queue,
  onPlayQueueTrack,
  onRemoveFromQueue,
  onClearQueue,
  currentQueueIndex,
  initialTab = 'details',
  currentTime = 0
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'queue' | 'lyrics'>('details');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [albumName, setAlbumName] = useState('');
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [playlistDropdownOpen, setPlaylistDropdownOpen] = useState(false);
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  // Resize constraints and state variables
  const [width, setWidth] = useState(() => {
    const saved = localStorage.getItem('vibe-sidebar-width');
    return saved ? parseInt(saved, 10) : 320;
  });
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate width starting from right screen edge back to drag position
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth >= 250 && newWidth <= 650) {
        setWidth(newWidth);
        localStorage.setItem('vibe-sidebar-width', newWidth.toString());
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Adjust document styling cursor dynamically
  useEffect(() => {
    if (isResizing) {
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  // Sync state with track changes
  useEffect(() => {
    if (track) {
      setTitle(track.title);
      setArtist(track.artist);
      setAlbumName(track.album);
      setGenre(track.genre);
      setYear(track.year);
      setIsSavedSuccessfully(false);
    }
  }, [track]);

  // Sync active tab with parent triggers
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Synchronized user lyrics hooks & states
  const [lyricsLines, setLyricsLines] = useState<Array<{ time: number; text: string }>>([]);
  const [activeLyricIndex, setActiveLyricIndex] = useState(-1);

  useEffect(() => {
    if (!track?.lyrics) {
      setLyricsLines([]);
      setActiveLyricIndex(-1);
      return;
    }
    const lines = track.lyrics.split('\n');
    const list: Array<{ time: number; text: string }> = [];
    lines.forEach(line => {
      const match = line.match(/^\[(\d{2}):(\d{2})\](.*)/);
      if (match) {
        const mins = parseInt(match[1]);
        const secs = parseInt(match[2]);
        const text = match[3].trim();
        list.push({ time: mins * 60 + secs, text });
      } else if (line.trim()) {
        list.push({ time: -1, text: line.trim() });
      }
    });
    setLyricsLines(list);
  }, [track]);

  useEffect(() => {
    if (lyricsLines.length === 0) return;
    let index = -1;
    for (let i = 0; i < lyricsLines.length; i++) {
      if (lyricsLines[i].time !== -1 && currentTime >= lyricsLines[i].time) {
        index = i;
      }
    }
    setActiveLyricIndex(index);
  }, [currentTime, lyricsLines]);

  // Smooth scroll active lyric into view
  useEffect(() => {
    if (activeTab === 'lyrics' && activeLyricIndex !== -1) {
      const activeEl = document.getElementById('active-lyric-item');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeLyricIndex, activeTab]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!track) return;
    const updated: Track = {
      ...track,
      title: title.trim() || track.title,
      artist: artist.trim() || track.artist,
      album: albumName.trim() || track.album,
      genre: genre.trim() || track.genre,
      year: year.trim() || track.year
    };
    onUpdateTrack(updated);
    setIsSavedSuccessfully(true);
    setTimeout(() => setIsSavedSuccessfully(false), 2500);
  };

  const toggleFavoriteLocal = () => {
    if (!track) return;
    const updated: Track = {
      ...track,
      isFavorite: !track.isFavorite
    };
    onUpdateTrack(updated);
  };

  const isLight = themeMode === 'light';
  
  // High-contrast clean color variables
  const sidebarBg = isLight ? 'bg-white border-neutral-250 text-neutral-800' : 'bg-[#121215]/95 backdrop-blur border-neutral-800/80 text-gray-100';
  const headerBg = isLight ? 'bg-neutral-50 border-neutral-250 text-neutral-700' : 'bg-[#0A0A0C] border-neutral-800/80 text-neutral-400';
  const borderCol = isLight ? 'border-neutral-200' : 'border-neutral-850';
  const textMuted = isLight ? 'text-neutral-500' : 'text-neutral-400';
  const cardBgStyle = isLight ? 'bg-neutral-50/80' : 'bg-neutral-900/45';
  const inputBgStyle = isLight ? 'bg-white border-neutral-300 text-neutral-900 focus:border-orange-500' : 'bg-[#18181F] border-neutral-700 focus:border-[#E95420] text-gray-100';

  const fileFormat = track ? (track.path.split('.').pop()?.toUpperCase() || (track.type === 'video' ? 'MP4' : 'MP3')) : '';

  return (
    <div
      className="relative h-full flex flex-row flex-shrink-0 select-none"
      style={{
        width: window.innerWidth < 1024 ? '100%' : `${width}px`,
        minWidth: window.innerWidth < 1024 ? '100%' : '250px',
        maxWidth: window.innerWidth < 1024 ? '100%' : '650px',
      }}
    >
      {/* Resizable drag handle on the left border */}
      <div
        className="absolute top-0 bottom-0 left-0 w-2.5 -ml-1 cursor-col-resize hover:bg-[#E95420]/50 active:bg-[#E95420] transition-colors z-40 flex items-center justify-center group"
        onMouseDown={(e) => {
          e.preventDefault();
          setIsResizing(true);
        }}
      >
        <div className="w-1 h-12 rounded-full bg-neutral-600/30 group-hover:bg-[#E95420]/80 group-active:bg-[#E95420] transition-colors" />
      </div>

      {/* Actual Sidebar contents container */}
      <div 
        id="meta-sidebar-panel" 
        className={`w-full flex-1 flex flex-col border-t lg:border-t-0 lg:border-l ${sidebarBg} h-full overflow-hidden transition-colors duration-200`}
      >
        {/* 1. Header with custom Collapse Trigger */}
        <div className={`flex items-center justify-between px-4 py-3 border-b ${headerBg} font-mono text-xs`}>
          <span className="font-semibold tracking-wider">TRÌNH PHÁT VÀ THƯ VIỆN</span>
          <button 
            id="close-meta-btn" 
            onClick={onClose} 
            className={`group/collapse flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium border hover:scale-[1.02] transition-all duration-200 cursor-pointer ${
              isLight 
                ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-700 hover:text-black' 
                : 'bg-neutral-900/60 hover:bg-neutral-800 border-neutral-800/80 text-neutral-300 hover:text-white'
            }`}
            title="Thu gọn bảng điều khiển (Mở lại ở mép phải cực màn hình)"
          >
            <ChevronRight size={13} className="text-[#E95420] group-hover/collapse:translate-x-0.5 transition-transform" />
            <span>Thu gọn bảng</span>
          </button>
        </div>

      {/* 2. Unified Navigation Tabs */}
      <div className={`grid grid-cols-3 text-[11px] border-b ${borderCol} font-mono select-none bg-neutral-900/10`}>
        <button
          onClick={() => setActiveTab('details')}
          className={`flex items-center justify-center gap-1 py-3 border-b-2 transition ${
            activeTab === 'details'
              ? 'border-[#E95420] text-white font-medium bg-neutral-500/5'
              : 'border-transparent text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <FileEdit size={12} />
          <span>Sửa Thẻ</span>
        </button>
        <button
          onClick={() => setActiveTab('queue')}
          className={`flex items-center justify-center gap-1 py-3 border-b-2 transition relative ${
            activeTab === 'queue'
              ? 'border-[#E95420] text-white font-medium bg-neutral-500/5'
              : 'border-transparent text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <ListMusic size={12} />
          <span>Hàng Đợi</span>
          <span className={`inline-block px-1 py-0.5 text-[8px] rounded-sm leading-none font-bold ${
            queue.length > 0 ? 'bg-[#E95420] text-white' : 'bg-neutral-800 text-neutral-600'
          }`}>
            {queue.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('lyrics')}
          className={`flex items-center justify-center gap-1 py-3 border-b-2 transition ${
            activeTab === 'lyrics'
              ? 'border-[#E95420] text-white font-medium bg-neutral-500/5'
              : 'border-transparent text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <AlignLeft size={12} />
          <span>Lời Nhạc</span>
        </button>
      </div>

      {/* Tab A Content View: Metadata / Song details */}
      {activeTab === 'details' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-6 animate-fade-in pb-28">
          {!track ? (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4">
              <FileEdit size={32} className={`mb-3 opacity-30 ${isLight ? 'text-neutral-400' : 'text-neutral-600'}`} />
              <p className={`text-xs font-mono leading-relaxed ${textMuted}`}>
                Nhấp chọn tập tin âm thanh hoặc video từ danh sách để xem chi tiết thông số hệ thống và chỉnh sửa thẻ siêu dữ liệu ID3.
              </p>
            </div>
          ) : (
            <>
              {/* Cover Artwork Card */}
              <div className={`flex gap-4 items-start p-3 rounded border ${borderCol} ${cardBgStyle}`}>
                <img
                  id="meta-cover-preview"
                  src={track.coverUrl}
                  alt={track.title}
                  className="w-18 h-18 object-cover rounded shadow border border-neutral-700/30 referrer-policy='no-referrer'"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h4 className={`text-xs font-semibold truncate ${isLight ? 'text-neutral-900' : 'text-white'}`}>{track.title}</h4>
                  <p className="text-[11px] truncate text-neutral-400">{track.artist}</p>
                  <span className={`inline-block text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded font-mono ${
                    track.type === 'video' ? 'bg-orange-600/20 text-orange-400 border border-orange-600/20' : 'bg-purple-600/20 text-purple-400 border border-purple-600/20'
                  }`}>
                    {track.type === 'video' ? 'VIDEO FILE' : 'AUDIO FILE'}
                  </span>
                </div>
              </div>

              {/* Play Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="meta-play-btn"
                  onClick={() => onPlayTrack(track)}
                  className={`flex items-center justify-center gap-1.5 py-2 text-xs rounded font-medium shadow text-white transition cursor-pointer hover:opacity-90 ${accentClass}`}
                >
                  <Play size={12} fill="white" />
                  <span>Phát tập tin</span>
                </button>
                
                <button
                  id="meta-favorite-btn"
                  onClick={toggleFavoriteLocal}
                  className={`flex items-center justify-center gap-1.5 py-2 text-xs border rounded transition cursor-pointer ${
                    track.isFavorite
                      ? 'bg-rose-950/20 text-rose-400 border-rose-800/40 hover:bg-rose-900/30'
                      : 'bg-neutral-850 text-neutral-300 border-neutral-700 hover:border-neutral-600'
                  }`}
                >
                  <Heart size={12} fill={track.isFavorite ? 'currentColor' : 'none'} className={track.isFavorite ? 'text-rose-500' : ''} />
                  <span>{track.isFavorite ? 'Yêu thích' : 'Yêu thích'}</span>
                </button>
              </div>

              {/* Quick Add to Playlist Dropdown */}
              <div className="relative">
                <button
                  id="meta-playlist-add-btn"
                  onClick={() => setPlaylistDropdownOpen(!playlistDropdownOpen)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs border rounded transition ${isLight ? 'bg-neutral-50 border-neutral-300 text-neutral-700 hover:bg-neutral-100' : 'bg-neutral-850 border-neutral-700 text-neutral-200 hover:border-neutral-600'}`}
                >
                  <div className="flex items-center gap-2">
                    <FolderPlus size={13} className="text-[#E95420]" />
                    <span>Thêm vào danh sách...</span>
                  </div>
                  <Plus size={12} />
                </button>

                {playlistDropdownOpen && (
                  <div className={`absolute left-0 right-0 mt-1 z-20 border rounded shadow-xl py-1 max-h-40 overflow-y-auto ${isLight ? 'bg-white border-neutral-300 text-neutral-800' : 'bg-neutral-850 border-neutral-700 text-neutral-300'}`}>
                    {playlists.map(pl => (
                      <button
                        key={pl.id}
                        onClick={() => {
                          onAddToPlaylist(track.id, pl.id);
                          setPlaylistDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-neutral-500/10 truncate transition"
                      >
                        {pl.name}
                      </button>
                    ))}
                    <div className={`border-t mt-1 ${borderCol}`}>
                      <button
                        onClick={() => {
                          onCreatePlaylistTrigger();
                          setPlaylistDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-[#E95420] hover:bg-neutral-500/10 font-semibold transition"
                      >
                        + Tạo playlist mới...
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* File Specification stats */}
              <div className={`p-3 rounded border space-y-2 ${borderCol} ${cardBgStyle}`}>
                <div className={`flex items-center gap-1.5 text-[9px] font-mono border-b pb-1.5 ${borderCol} ${textMuted}`}>
                  <HardDrive size={11} />
                  <span>THÔNG SỐ FILE TRÊN UBUNTU HỆ THỐNG</span>
                </div>
                
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-1.5 text-[11px] font-mono">
                  <div>
                    <span className="text-neutral-500 block text-[9px]">ĐỊNH DẠNG</span>
                    <span className="text-neutral-300">{fileFormat}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px]">DUNG LƯỢNG</span>
                    <span className="text-neutral-300">{track.fileSize}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px]">MỨC ĐỘ NÉN (BITRATE)</span>
                    <span className="text-neutral-300">{track.bitrate || 'Unknown'}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px]">SAMPLING RATIO</span>
                    <span className="text-neutral-300">{track.sampleRate || 'Unknown'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-neutral-500 block text-[9px]">ĐƯỜNG DẪN TRÊN ĐĨA CỨNG</span>
                    <span className="text-neutral-300 truncate block hover:text-white cursor-help text-[10px]" title={track.path}>
                      {track.path}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block text-[9px]">LƯỢT PHÁT</span>
                    <span className="text-neutral-350">{track.playCount} lần nghe</span>
                  </div>
                </div>
              </div>

              {/* ID3 Meta Tags Editor Form */}
              <form onSubmit={handleSave} className="space-y-3.5">
                <div className={`flex items-center gap-1.5 text-[9px] font-mono border-b pb-1.5 ${borderCol} ${textMuted}`}>
                  <Hash size={11} />
                  <span>CẬP NHẬT TRÌNH METADATA (LƯU SQLITE)</span>
                </div>

                {isSavedSuccessfully && (
                  <div className="p-2 text-xs bg-emerald-950/20 text-emerald-400 border border-emerald-800/40 rounded text-center animate-fade-in font-mono">
                    Đã lưu Metadata vào SQLite của Ubuntu!
                  </div>
                )}

                {/* Title Edit */}
                <div className="space-y-1">
                  <label htmlFor="meta-title-input" className="block text-[9px] font-mono text-neutral-400">Tên bài hát / Video *</label>
                  <input
                    id="meta-title-input"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#E95420] ${inputBgStyle}`}
                    required
                  />
                </div>

                {/* Artist Edit */}
                <div className="space-y-1">
                  <label htmlFor="meta-artist-input" className="block text-[9px] font-mono text-neutral-400">Nghệ sĩ biểu diễn</label>
                  <input
                    id="meta-artist-input"
                    type="text"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#E95420] ${inputBgStyle}`}
                  />
                </div>

                {/* Album Edit */}
                <div className="space-y-1">
                  <label htmlFor="meta-album-input" className="block text-[9px] font-mono text-neutral-400">Thuộc Album</label>
                  <input
                    id="meta-album-input"
                    type="text"
                    value={albumName}
                    onChange={(e) => setAlbumName(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#E95420] ${inputBgStyle}`}
                  />
                </div>

                {/* Genre and Year */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="meta-genre-input" className="block text-[9px] font-mono text-neutral-400">Thể loại</label>
                    <input
                      id="meta-genre-input"
                      type="text"
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      className={`w-full px-2.5 py-1.5 text-xs border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#E95420] ${inputBgStyle}`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="meta-year-input" className="block text-[9px] font-mono text-neutral-400">Năm phát hành</label>
                    <input
                      id="meta-year-input"
                      type="text"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className={`w-full px-2.5 py-1.5 text-xs border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#E95420] font-mono ${inputBgStyle}`}
                    />
                  </div>
                </div>

                <button
                  id="save-meta-btn"
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 py-2 mt-2 text-xs font-semibold text-white bg-neutral-800 border border-neutral-700 hover:border-neutral-520 rounded transition cursor-pointer hover:bg-neutral-750"
                >
                  <Save size={13} className="text-neutral-400" />
                  <span>Cập nhật ID3 Tags</span>
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Tab B Content View: Play Queue List */}
      {activeTab === 'queue' && (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4 animate-fade-in pb-28">
          {/* Queue Header Controls */}
          <div className="flex items-center justify-between border-b border-neutral-800/80 pb-2 flex-shrink-0">
            <span className="text-[11px] font-mono font-semibold text-neutral-400 uppercase tracking-wide">
              HÀNG ĐỢI PHÁT ({queue.length})
            </span>
            {queue.length > 0 && (
              <button
                id="clear-queue-sidebar"
                onClick={onClearQueue}
                className="text-red-400 hover:text-red-300 text-[10px] font-bold tracking-wider hover:underline flex items-center gap-1 transition-all"
                title="Làm trống toàn bộ hàng đợi phát nhạc"
              >
                <Trash2 size={11} />
                <span>XÓA SẠCH SẼ</span>
              </button>
            )}
          </div>

          {/* Queue Scroller */}
          {currentQueueIndex === -1 && queue.length > 0 && (
            <div className={`p-2.5 border text-[10px] rounded leading-relaxed text-center flex-shrink-0 ${
              isLight 
                ? 'bg-sky-50 border-sky-100 text-sky-700 font-sans' 
                : 'bg-sky-950/15 border-sky-900/30 text-sky-400 font-sans'
            }`}>
              💡 Bạn đang phát bài hát độc lập. Nhấp vào bài bất kỳ bên dưới để chuyển sang phát tiếp nối từ Hàng đợi.
            </div>
          )}

          <div className="space-y-1.5 pr-1">
            {queue.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                <ListMusic size={32} className={`mb-3 opacity-20 ${isLight ? 'text-neutral-450' : 'text-neutral-600'}`} />
                <p className="text-xs font-mono text-neutral-500 italic">
                  Chưa có bài hát nào trong hàng đợi phát.
                </p>
                <p className="text-[10px] text-neutral-500/80 mt-2">
                  Hãy nhấp chuột phải hoặc nhấn Thêm vào Queue từ kho nhạc của bạn!
                </p>
              </div>
            ) : (
              queue.map((trackItem, idx) => {
                const isCurrent = idx === currentQueueIndex;
                return (
                  <div
                    key={`${trackItem.id}-${idx}`}
                    className={`flex items-center justify-between p-2 rounded text-xs border transition group ${
                      isCurrent 
                        ? 'bg-[#E95420]/15 border-[#E95420]/30 text-white font-medium shadow-sm' 
                        : isLight 
                          ? 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-800' 
                          : 'bg-[#18181C]/90 border-transparent hover:bg-neutral-800/40 text-neutral-300 hover:border-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {/* Indicator text/icon */}
                      <span className="w-4 text-center font-mono text-[10px] text-neutral-500 flex-shrink-0">
                        {isCurrent ? (
                          <span className="text-[#E95420] animate-pulse font-bold">●</span>
                        ) : (
                          idx + 1
                        )}
                      </span>
                      
                      {/* Cover art */}
                      <img 
                        src={trackItem.coverUrl} 
                        className="w-8 h-8 object-cover rounded shadow-xs flex-shrink-0 border border-neutral-700/10 referrer-policy='no-referrer'" 
                        alt="" 
                      />

                      {/* Title Artist block */}
                      <div className="min-w-0 flex-1">
                        <p className={`truncate font-semibold text-xs transition-colors ${isCurrent ? 'text-white' : isLight ? 'text-neutral-900' : 'text-slate-100'}`}>
                          {trackItem.title}
                        </p>
                        <p className={`text-[10px] truncate ${textMuted}`}>{trackItem.artist}</p>
                      </div>
                    </div>
                    
                    {/* Action Tools */}
                    <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                      {!isCurrent ? (
                        <button
                          onClick={() => onPlayQueueTrack(idx)}
                          className={`opacity-40 group-hover:opacity-100 text-[10px] px-2 py-0.5 rounded border transition inline-block cursor-pointer ${
                            isLight
                              ? 'bg-white border-neutral-300 hover:bg-neutral-150 hover:border-neutral-400 text-neutral-700'
                              : 'bg-neutral-800 border-neutral-750 hover:bg-neutral-700 hover:text-white text-neutral-300'
                          }`}
                        >
                          Phát ngay
                        </button>
                      ) : (
                        <span className="text-[9px] uppercase tracking-widest font-mono text-[#E95420] px-1.5 py-0.5 rounded bg-[#E95420]/10 border border-[#E95420]/20">
                          Playing
                        </span>
                      )}
                      
                      <button
                        onClick={() => onRemoveFromQueue(idx)}
                        className={`p-1 text-neutral-500 hover:text-red-400 transition-all rounded hover:bg-neutral-500/10 ${isCurrent ? 'hidden' : 'inline-block'}`}
                        title="Xóa ra khỏi hàng đợi"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab C Content View: Sync Lyrics display */}
      {activeTab === 'lyrics' && (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4 animate-fade-in pb-28">
          {/* Lyrics Header Controls */}
          <div className="flex items-center justify-between border-b border-neutral-800/80 pb-2 flex-shrink-0">
            <span className="text-[11px] font-mono font-semibold text-neutral-400 uppercase tracking-wide">
              ĐỒNG BỘ LỜI BÀI HÁT (LYRICS SYNC)
            </span>
          </div>

          {/* Lyrics list wrapper */}
          <div className="space-y-3.5 pr-1 text-center py-2 flex flex-col items-center">
            {!track ? (
              <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                <AlignLeft size={32} className={`mb-3 opacity-20 ${isLight ? 'text-neutral-450' : 'text-neutral-600'}`} />
                <p className="text-xs font-mono text-neutral-500 italic">
                  Chưa chọn bài hát nào. Nhấp một ca khúc để hiển thị lời nhạc!
                </p>
              </div>
            ) : !track.lyrics || track.lyrics.trim() === '' ? (
              <div className="flex flex-col items-center justify-center text-center py-16 px-4">
                <AlignLeft size={32} className={`mb-3 opacity-20 ${isLight ? 'text-neutral-450' : 'text-neutral-600'}`} />
                <p className="text-xs font-mono text-neutral-500 italic">
                  Không tìm thấy lời bài hát thích hợp cho ca khúc này.
                </p>
              </div>
            ) : (
              lyricsLines.map((line, idx) => {
                const isActive = idx === activeLyricIndex;
                return (
                  <p
                    key={idx}
                    id={isActive ? 'active-lyric-item' : undefined}
                    className={`text-xs transition-all duration-300 px-4 py-2 rounded-md select-text leading-relaxed whitespace-pre-wrap ${
                      isActive 
                        ? 'text-white font-semibold text-sm scale-102 bg-[#E95420]/20 border border-[#E95420]/30 shadow-md ring-1 ring-[#E95420]/30' 
                        : isLight 
                          ? 'text-neutral-500 hover:text-neutral-900 opacity-80' 
                          : 'text-neutral-400 opacity-60 hover:opacity-100 hover:text-white'
                    }`}
                  >
                    {line.text}
                  </p>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  </div>
);
};
