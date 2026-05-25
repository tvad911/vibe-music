/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Track, Album, Playlist, EQSettings, SystemSettings } from './types';
import { INITIAL_TRACKS, INITIAL_ALBUMS, INITIAL_PLAYLISTS, PRESET_FOLDERS } from './data/mockTracks';
import { UbuntuDesktop } from './components/UbuntuDesktop';
import { MainDashboard } from './components/MainDashboard';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { VideoPlayerView } from './components/VideoPlayerView';
import { MetaEditSidebar } from './components/MetaEditSidebar';
import { EQModal, CreateModal, FolderScanModal } from './components/Modals';
import { 
  Play, Search, Headphones, AlertTriangle, Menu, Folder, Disc, ListMusic, 
  Heart, Film, Settings as SettingsIcon, LayoutGrid, LayoutList, Sliders, ChevronRight, X, Home
} from 'lucide-react';

export default function App() {
  // 1. Core State Engine with localStorage Persistence
  const [tracks, setTracks] = useState<Track[]>(() => {
    const saved = localStorage.getItem('vibe_tracks_sqlite');
    return saved ? JSON.parse(saved) : INITIAL_TRACKS;
  });

  const [albums, setAlbums] = useState<Album[]>(() => {
    const saved = localStorage.getItem('vibe_albums_sqlite');
    if (saved) {
      const parsed: Album[] = JSON.parse(saved);
      // Merge missing INITIAL_ALBUMS to make sure we have enough items for pagination demonstration
      const existingIds = new Set(parsed.map(a => a.id));
      const missing = INITIAL_ALBUMS.filter(a => !existingIds.has(a.id));
      return [...parsed, ...missing];
    }
    return INITIAL_ALBUMS;
  });

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem('vibe_playlists_sqlite');
    return saved ? JSON.parse(saved) : INITIAL_PLAYLISTS;
  });

  const [folders, setFolders] = useState(() => {
    const saved = localStorage.getItem('vibe_folders_sqlite');
    return saved ? JSON.parse(saved) : PRESET_FOLDERS;
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('vibe_settings');
    if (saved) return JSON.parse(saved);
    return {
      fontFamily: 'Inter',
      accentColor: 'orange',
      themeMode: 'dark',
      autoScan: true,
      mprisEnabled: true,
      showSystemNotifications: true,
      miniPlayerMode: false
    };
  });

  const [eqSettings, setEqSettings] = useState<EQSettings>({
    band60: 2,
    band230: 4,
    band910: 0,
    band4k: -1,
    band14k: 3,
    preset: 'Rock'
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('vibe_tracks_sqlite', JSON.stringify(tracks));
  }, [tracks]);

  useEffect(() => {
    localStorage.setItem('vibe_albums_sqlite', JSON.stringify(albums));
  }, [albums]);

  useEffect(() => {
    localStorage.setItem('vibe_playlists_sqlite', JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem('vibe_folders_sqlite', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('vibe_settings', JSON.stringify(settings));
  }, [settings]);

  // 2. Playback Audio Elements Manager
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeTrack, setActiveTrack] = useState<Track | null>(() => {
    const audioFiles = tracks.filter(t => t.type === 'audio');
    return audioFiles.length > 0 ? audioFiles[0] : null;
  });
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'all' | 'one'>('none');

  // Queue lists manager
  const [queue, setQueue] = useState<Track[]>(() => {
    return tracks.filter(t => t.type === 'audio');
  });
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);

  // Sync queue indices when activeTrack changes
  useEffect(() => {
    if (activeTrack) {
      const idx = queue.findIndex(t => t.id === activeTrack.id);
      if (idx !== -1) {
        setCurrentQueueIndex(idx);
      }
    }
  }, [activeTrack, queue]);

  // Handle actual audio playing triggers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeTrack && activeTrack.type === 'audio') {
      audio.src = activeTrack.url;
      // load metadata
      audio.load();
      if (isPlaying) {
        audio.play().catch(() => setIsPlaying(false));
      }
    } else {
      audio.pause();
    }
  }, [activeTrack?.id]);

  // Sync play states
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && activeTrack?.type === 'audio') {
      if (isPlaying) {
        audio.play().catch(() => setIsPlaying(false));
      } else {
        audio.pause();
      }
    }
    
    const video = videoRef.current;
    if (video && activeTrack?.type === 'video') {
      if (isPlaying) {
        video.play().catch(() => setIsPlaying(false));
      } else {
        video.pause();
      }
    }
  }, [isPlaying, activeTrack?.id]);

  // Sync volume and static mute state
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
      audio.muted = isMuted;
    }
    const video = videoRef.current;
    if (video) {
      video.volume = volume;
      video.muted = isMuted;
    }
  }, [volume, isMuted, activeTrack?.id]);

  // Audio/Video Event Listeners setup
  const onAudioTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onAudioLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const onAudioEnded = () => {
    handleNextTrack();
  };

  const onVideoTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const onVideoLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const onVideoEnded = () => {
    handleNextTrack();
  };

  const handleNextTrack = () => {
    // Record playtime logs increment as well in database
    if (activeTrack) {
      setTracks(prev => prev.map(t => t.id === activeTrack.id ? { ...t, playCount: t.playCount + 1 } : t));
    }

    if (repeatMode === 'one') {
      if (activeTrack?.type === 'video') {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => {});
        }
      } else if (activeTrack?.type === 'audio') {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
      }
      return;
    }

    // Single file playback mode: stop here when song ends, as requested by the user.
    if (currentQueueIndex === -1) {
      setIsPlaying(false);
      return;
    }

    if (queue.length === 0) return;

    let nextIndex = currentQueueIndex + 1;

    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (nextIndex >= queue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }

    const nextTrack = queue[nextIndex];
    if (nextTrack) {
      setActiveTrack(nextTrack);
      setIsPlaying(true);
      if (nextTrack.type === 'video') {
        setActiveTab('video');
      }
    }
  };

  const handlePrevTrack = () => {
    // Single file playback mode: restart the current track.
    if (currentQueueIndex === -1) {
      if (activeTrack?.type === 'video' && videoRef.current) {
        videoRef.current.currentTime = 0;
      } else if (activeTrack?.type === 'audio' && audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      return;
    }

    if (queue.length === 0) return;

    let prevIndex = currentQueueIndex - 1;
    if (prevIndex < 0) {
      if (repeatMode === 'all') {
        prevIndex = queue.length - 1;
      } else {
        prevIndex = 0;
      }
    }

    const prevTrack = queue[prevIndex];
    if (prevTrack) {
      setActiveTrack(prevTrack);
      setIsPlaying(true);
      if (prevTrack.type === 'video') {
        setActiveTab('video');
      }
    }
  };

  // 3. User Interface tabs layout router states
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMetaSidebarOpen, setIsMetaSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'details' | 'queue' | 'lyrics'>('details');

  // Modals state
  const [isEQOpen, setIsEQOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createType, setCreateType] = useState<'album' | 'playlist'>('playlist');
  const [isFolderScanOpen, setIsFolderScanOpen] = useState(false);

  // Multi folder actions
  const handleToggleFolder = (path: string) => {
    setFolders(prev => prev.map(f => f.path === path ? { ...f, enabled: !f.enabled } : f));
  };

  const handleRemoveFolder = (path: string) => {
    setFolders(prev => prev.filter(f => f.path !== path));
  };

  const handleAddFolder = (path: string) => {
    if (folders.some(f => f.path.toLowerCase() === path.toLowerCase())) {
      alert("Đường dẫn này đã tồn tại trong danh mục nguồn quét.");
      return;
    }
    const newFolder = {
      path,
      fileCount: Math.floor(Math.random() * 4) + 1, // Simulating scan file counts
      enabled: true
    };
    setFolders(prev => [...prev, newFolder]);
    
    // Auto-scan file addition simulation
    alert(`Đã thêm nguồn thư mục ${path} vào SQLite. Nhấp "Scan" hoặc gõ trong Terminal để nạp tệp.`);
  };

  // Click on track anywhere with optional layout context
  const handleTrackSelect = (track: Track, _contextTracks?: Track[]) => {
    // When playing 1 file directly, instead of putting it into the queue or loading context tracks,
    // we set currentQueueIndex to -1. This ensures that the active queue is preserved untouched.
    setCurrentQueueIndex(-1);
    setActiveTrack(track);
    setIsMetaSidebarOpen(true);
    setSidebarTab('details');
    setIsPlaying(true);
    if (track.type === 'video') {
      setActiveTab('video');
    }
  };

  const handlePlayTrackDirectly = (track: Track, _contextTracks?: Track[]) => {
    // When playing 1 file directly, instead of putting it into the queue or loading context tracks,
    // we set currentQueueIndex to -1. This ensures that the active queue is preserved untouched.
    setCurrentQueueIndex(-1);
    setActiveTrack(track);
    setIsMetaSidebarOpen(true);
    setSidebarTab('details');
    setIsPlaying(true);
    if (track.type === 'video') {
      setActiveTab('video');
    }
  };

  const handleAddToQueue = (newTracks: Track | Track[]) => {
    const tracksToAdd = Array.isArray(newTracks) ? newTracks : [newTracks];
    if (tracksToAdd.length === 0) return;
    setQueue(prev => [...prev, ...tracksToAdd]);
    // Notify user in system-friendly style
    alert(`Đã thêm ${tracksToAdd.length} bản nhạc tương thích vào Hàng đợi.`);
  };

  const handleReplaceQueue = (newTracks: Track[], activeIndex = 0) => {
    if (newTracks.length === 0) return;
    setQueue(newTracks);
    setCurrentQueueIndex(activeIndex);
    
    const selected = newTracks[activeIndex];
    if (selected) {
      setActiveTrack(selected);
      setIsMetaSidebarOpen(true);
      setSidebarTab('queue'); // Focus queue sidebar tab immediately for better visibility!
      setIsPlaying(true);
      if (selected.type === 'video') {
        setActiveTab('video');
      }
    }
    alert(`Đã nạp ${newTracks.length} bài hát thay thế toàn bộ Hàng đợi.`);
  };

  const handleToggleQueueSidebar = () => {
    if (isMetaSidebarOpen && sidebarTab === 'queue') {
      setIsMetaSidebarOpen(false);
    } else {
      setIsMetaSidebarOpen(true);
      setSidebarTab('queue');
    }
  };

  const handleToggleLyricsSidebar = () => {
    if (isMetaSidebarOpen && sidebarTab === 'lyrics') {
      setIsMetaSidebarOpen(false);
    } else {
      setIsMetaSidebarOpen(true);
      setSidebarTab('lyrics');
    }
  };

  const handleToggleFavorite = (trackId: string) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, isFavorite: !t.isFavorite } : t));
    
    // Sync with currently active track if it's the one
    if (activeTrack && activeTrack.id === trackId) {
      setActiveTrack(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  };

  // Modify track tags in sidebar details
  const handleUpdateTrackMeta = (updatedTrack: Track) => {
    setTracks(prev => prev.map(t => t.id === updatedTrack.id ? updatedTrack : t));
    setActiveTrack(updatedTrack);
  };

  // Append track index into customized playlists
  const handleAddTrackToPlaylist = (trackId: string, playlistId: string) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        if (pl.trackIds.includes(trackId)) {
          alert("Bản nhạc này đã có sẵn trong danh mục phát.");
          return pl;
        }
        return {
          ...pl,
          trackIds: [...pl.trackIds, trackId]
        };
      }
      return pl;
    }));
  };

  const handleRemoveTrackFromPlaylist = (trackId: string, playlistId: string) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        return {
          ...pl,
          trackIds: pl.trackIds.filter(id => id !== trackId)
        };
      }
      return pl;
    }));
  };

  // Modal create handlers
  const handleCreateSubmit = (data: { name: string; description: string; coverUrl: string; artist?: string }) => {
    if (createType === 'album') {
      const newAlb: Album = {
        id: `album-${Date.now()}`,
        name: data.name,
        artist: data.artist || 'Unknown Artist',
        description: data.description,
        coverUrl: data.coverUrl,
        year: new Date().getFullYear().toString()
      };
      setAlbums(prev => [...prev, newAlb]);
    } else {
      const newPlay: Playlist = {
        id: `playlist-${Date.now()}`,
        name: data.name,
        description: data.description,
        coverUrl: data.coverUrl,
        trackIds: []
      };
      setPlaylists(prev => [...prev, newPlay]);
    }
  };

  // Folder Scans simulation
  const handleScanFoldersSim = () => {
    const docScannerAlert = "Đang kết nối SQLite DB... Quét thư mục... ";
    
    // Simulate finding 2 more lofi beats
    const extraTracks: Track[] = [
      {
        id: 'track-extra-1',
        title: 'Spring Blossom Tea',
        artist: 'Yaru Acoustic',
        album: 'Manticore Melodies',
        duration: 215,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80',
        type: 'audio',
        path: '/home/ubuntu/Music/Spring_Blossom_Tea.mp3',
        genre: 'Acoustic / Folk',
        year: '2026',
        fileSize: '4.92 MB',
        bitrate: '320 kbps',
        sampleRate: '44.1 kHz',
        isFavorite: false,
        dateAdded: new Date().toISOString(),
        playCount: 1
      },
      {
        id: 'track-extra-2',
        title: 'Deep Purple Shell',
        artist: 'Aero Dynamic',
        album: 'Lunar Lobster Groove',
        duration: 384,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
        type: 'audio',
        path: '/home/ubuntu/Music/Deep_Purple_Shell.mp3',
        genre: 'Deep House',
        year: '2025',
        fileSize: '8.79 MB',
        bitrate: '320 kbps',
        sampleRate: '48.0 kHz',
        isFavorite: true,
        dateAdded: new Date().toISOString(),
        playCount: 4
      }
    ];

    // Avoid double imports
    let addedCount = 0;
    setTracks(prev => {
      const merged = [...prev];
      extraTracks.forEach(t => {
        if (!merged.some(m => m.id === t.id)) {
          merged.push(t);
          addedCount++;
        }
      });
      return merged;
    });

    setFolders(prev => prev.map(f => f.enabled ? { ...f, fileCount: f.fileCount + (addedCount > 0 ? 1 : 0) } : f));

    // notification
    alert(`Đã hoàn tất rà quét! Tìm thấy thêm ${addedCount} bản nhạc mới tương thích, được nạp đồng bộ trực tiếp vào cơ sở dữ liệu SQLite!`);
  };

  // Accent styles builders
  const accentClasses = {
    orange: 'bg-[#E95420] hover:bg-[#E95420]/90 text-white',
    teal: 'bg-[#008080] hover:bg-[#008080]/90 text-white',
    grape: 'bg-[#5c3566] hover:bg-[#5c3566]/90 text-white',
    green: 'bg-[#4e9a06] hover:bg-[#4e9a06]/90 text-white',
    blue: 'bg-[#3465a4] hover:bg-[#3465a4]/90 text-white',
    slate: 'bg-[#555753] hover:bg-[#555753]/90 text-white'
  };

  const accentHexes = {
    orange: '#E95420',
    teal: '#008080',
    grape: '#5c3566',
    green: '#4e9a06',
    blue: '#3465a4',
    slate: '#555753'
  };

  const themeAccentStyle = accentClasses[settings.accentColor];
  const themeAccentHex = accentHexes[settings.accentColor];

  // Dynamic system styling variables: Standard Dark vs Light
  const windowThemeBg = settings.themeMode === 'light' 
    ? 'bg-[#E5E5E5] text-neutral-900' 
    : 'bg-[#0A0A0B] text-slate-100';

  const secondaryPanelBg = settings.themeMode === 'light'
    ? 'bg-[#FFFFFF] border-neutral-300 text-neutral-800'
    : 'bg-white/5 border-white/10 text-slate-100';

  const sidebarThemeStyle = settings.themeMode === 'light'
    ? 'bg-[#DFDFDF] border-neutral-300 text-neutral-700'
    : 'bg-[#111114] border-r border-white/5 text-slate-400 animate-fade-in';

  const sidebarTabActiveStyle = settings.themeMode === 'light'
    ? 'bg-neutral-200 text-neutral-950 shadow-xs border border-neutral-300'
    : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md';

  return (
    <UbuntuDesktop
      activeTrack={activeTrack}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying(!isPlaying)}
      onNext={handleNextTrack}
      onPrev={handlePrevTrack}
      currentTime={currentTime}
      duration={duration}
      onSeek={(t) => {
        if (activeTrack?.type === 'video') {
          if (videoRef.current) {
            videoRef.current.currentTime = t;
          }
        } else {
          if (audioRef.current) {
            audioRef.current.currentTime = t;
          }
        }
        setCurrentTime(t);
      }}
      volume={volume}
      onVolumeChange={(v) => setVolume(v)}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      onScanFolders={handleScanFoldersSim}
      settings={settings}
    >
      
      {/* Real Background HTML5 Audio controller */}
      <audio
        ref={audioRef}
        onTimeUpdate={onAudioTimeUpdate}
        onLoadedMetadata={onAudioLoadedMetadata}
        onEnded={onAudioEnded}
      />

      {/* WINDOW BODY FLEX */}
      <div id="vibe-window-layout" className={`flex-1 flex max-h-full overflow-hidden ${windowThemeBg}`}>
        
        {/* A. LEFT SIDEBAR OF WRAPPED MEDIA WINDOW (GTK Side panel navigation) */}
        <div id="gtk-vibe-left-nav" className={`w-52 flex flex-col justify-between border-r ${sidebarThemeStyle}`}>
          
          {/* Logo & title */}
          <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-120px)]">
            <div 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 cursor-pointer select-none pb-3 border-b border-white/5 hover:opacity-90 transition-all duration-200"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-500 to-purple-700 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                <span className="text-xs font-mono font-bold leading-none">V</span>
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-white">Vibe</h1>
                <p className="text-[9px] font-mono uppercase font-bold text-neutral-450 tracking-widest mt-0.5">Player 24.04</p>
              </div>
            </div>

            {/* Quick Search widget input */}
            <div className="relative">
              <input
                id="sidebar-search-box-input"
                type="text"
                placeholder="Tìm nhạc, video..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'search') setActiveTab('search');
                }}
                className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-full outline-none font-sans transition-all duration-200 ${
                  settings.themeMode === 'light'
                    ? 'bg-white border border-neutral-300 text-neutral-800'
                    : 'bg-white/5 border border-white/10 text-slate-100 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/30'
                }`}
              />
              <Search size={12} className="absolute left-3 top-2 text-neutral-500" />
            </div>

            {/* Nav list categories */}
            <nav id="vibe-nav-links" className="space-y-1 pt-2">
              <button
                id="tab-btn-home"
                onClick={() => setActiveTab('home')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wide rounded-md transition duration-200 text-left cursor-pointer ${
                  activeTab === 'home' 
                    ? (settings.themeMode === 'light' ? 'bg-neutral-200 text-neutral-950 font-semibold border-l-4 border-orange-500' : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md font-medium') 
                    : 'text-slate-400 hover:text-white hover:bg-white/5 transition-all'
                }`}
              >
                <Home size={15} className={activeTab === 'home' ? 'text-orange-500' : ''} />
                <span>Trang chủ</span>
              </button>

              <button
                id="tab-btn-media"
                onClick={() => setActiveTab('media')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wide rounded-md transition duration-200 text-left cursor-pointer ${
                  activeTab === 'media'
                    ? (settings.themeMode === 'light' ? 'bg-neutral-200 text-neutral-950 font-semibold border-l-4 border-orange-500' : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md font-medium')
                    : 'text-slate-400 hover:text-white hover:bg-white/5 transition-all'
                }`}
              >
                <Folder size={15} className={activeTab === 'media' ? 'text-orange-500' : ''} />
                <span>Media Library</span>
              </button>

              <button
                id="tab-btn-album"
                onClick={() => setActiveTab('album')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wide rounded-md transition duration-200 text-left cursor-pointer ${
                  activeTab === 'album' || activeTab === 'album_detail'
                    ? (settings.themeMode === 'light' ? 'bg-neutral-200 text-neutral-950 font-semibold border-l-4 border-orange-500' : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md font-medium')
                    : 'text-slate-400 hover:text-white hover:bg-white/5 transition-all'
                }`}
              >
                <Disc size={15} className={(activeTab === 'album' || activeTab === 'album_detail') ? 'text-orange-500' : ''} />
                <span>Albums</span>
              </button>

              <button
                id="tab-btn-playlist"
                onClick={() => setActiveTab('playlist')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wide rounded-md transition duration-200 text-left cursor-pointer ${
                  activeTab === 'playlist' || activeTab === 'playlist_detail'
                    ? (settings.themeMode === 'light' ? 'bg-neutral-200 text-neutral-950 font-semibold border-l-4 border-orange-500' : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md font-medium')
                    : 'text-slate-400 hover:text-white hover:bg-white/5 transition-all'
                }`}
              >
                <ListMusic size={15} className={(activeTab === 'playlist' || activeTab === 'playlist_detail') ? 'text-orange-500' : ''} />
                <span>Playlists</span>
              </button>

              <button
                id="tab-btn-favorites"
                onClick={() => setActiveTab('favorites')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wide rounded-md transition duration-200 text-left cursor-pointer ${
                  activeTab === 'favorites'
                    ? (settings.themeMode === 'light' ? 'bg-neutral-200 text-neutral-950 font-semibold border-l-4 border-orange-500' : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md font-medium')
                    : 'text-slate-400 hover:text-white hover:bg-white/5 transition-all'
                }`}
              >
                <Heart size={15} className={activeTab === 'favorites' ? 'text-orange-500' : ''} />
                <span>Favorites</span>
              </button>

              {activeTrack?.type === 'video' && (
                <button
                  id="tab-btn-video"
                  onClick={() => setActiveTab('video')}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wide rounded-md transition duration-200 text-left cursor-pointer ${
                    activeTab === 'video'
                      ? (settings.themeMode === 'light' ? 'bg-neutral-200 text-neutral-950 font-semibold border-l-4 border-orange-500' : 'bg-white/5 border-l-4 border-orange-500 text-white rounded-r-md font-medium')
                      : 'text-slate-400 hover:text-white hover:bg-white/5 transition-all'
                  }`}
                >
                  <Film size={15} className={activeTab === 'video' ? 'text-orange-500' : ''} />
                  <span>Trình Chiếu Video</span>
                </button>
              )}
            </nav>
          </div>

          {/* Sidebar drawer footer quick play indicators */}
          <div className="p-4 border-t border-neutral-700/10 flex flex-col gap-2 font-mono text-[9px] text-neutral-500 select-none">
            <span className="flex items-center gap-1.5 truncate">
              <span className={`w-1.5 h-1.5 rounded-full inline-block ${isPlaying ? 'bg-emerald-500 animate-ping' : 'bg-amber-450'}`} />
              SQLite DB: online
            </span>
            <span>OS Build: 22.04 LTS x64</span>
          </div>
        </div>

        {/* B. MAIN CENTER CONTENT PORT CONTAINER */}
        <div id="vibe-central-port" className={`flex-1 flex flex-col min-w-0 max-h-screen ${
          settings.themeMode === 'light' ? 'bg-[#EEEEEE]' : 'bg-gradient-to-b from-[#16161a] to-[#0A0A0B]'
        }`}>
          {/* Header Bar title with custom maximize/closing buttons */}
          <div className={`h-10 border-b flex items-center justify-between px-5 py-4 select-none ${
            settings.themeMode === 'light' 
              ? 'bg-neutral-200 border-neutral-300' 
              : 'bg-[#111114] border-white/5'
          }`}>
            <span className="text-xs font-mono font-bold text-neutral-450">
              VIBE GTK APPLICATION FRAME
            </span>
            {/* Native GNOME buttons */}
            <div className="flex gap-2.5">
              <button 
                id="window-min-btn"
                onClick={() => alert("Ứng dụng không thể thu nhỏ hoàn toàn trong trình duyệt web.")}
                className="w-3.5 h-3.5 bg-neutral-750 hover:bg-neutral-700 text-neutral-400 rounded-full flex items-center justify-center text-[8px]"
              >
                &ndash;
              </button>
              <button 
                id="window-max-btn"
                onClick={() => alert("Cửa sổ Vibe Player đã chiếm diện tích làm việc tối đa của Ubuntu.")}
                className="w-3.5 h-3.5 bg-neutral-750 hover:bg-neutral-700 text-neutral-400 rounded-full flex items-center justify-center text-[7px]"
              >
                &#9633;
              </button>
              <button 
                id="window-close-btn"
                onClick={() => alert("Để đóng Vibe Media Player hoàn toàn, hãy bấm vào nút Trash hoặc Files ở Left Dash bar của Ubuntu.")}
                className="w-3.5 h-3.5 bg-red-600/30 hover:bg-red-650 text-red-100 rounded-full flex items-center justify-center text-[8px]"
              >
                &times;
              </button>
            </div>
          </div>

          {/* Active ViewPort Wrapper */}
          {activeTab === 'video' ? (
            <VideoPlayerView
              track={activeTrack}
              onBack={() => setActiveTab('media')}
              accentClass={themeAccentStyle}
              videoRef={videoRef}
              onTimeUpdate={onVideoTimeUpdate}
              onLoadedMetadata={onVideoLoadedMetadata}
              onEnded={onVideoEnded}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(!isPlaying)}
              currentTime={currentTime}
              duration={duration}
              onSeek={(t) => {
                if (videoRef.current) {
                  videoRef.current.currentTime = t;
                }
                setCurrentTime(t);
              }}
              volume={volume}
              onVolumeChange={(v) => setVolume(v)}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
            />
          ) : (
            <MainDashboard
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              tracks={tracks}
              albums={albums}
              playlists={playlists}
              settings={settings}
              onUpdateSettings={setSettings}
              onPlayTrack={handlePlayTrackDirectly}
              onTrackSelect={handleTrackSelect}
              onToggleFavorite={handleToggleFavorite}
              onAddTrackToPlaylist={handleAddTrackToPlaylist}
              onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
              onTriggerCreateAlbum={() => {
                setCreateType('album');
                setIsCreateOpen(true);
              }}
              onTriggerCreatePlaylist={() => {
                setCreateType('playlist');
                setIsCreateOpen(true);
              }}
              onTriggerEQ={() => setIsEQOpen(true)}
              onScanFolders={() => setIsFolderScanOpen(true)}
              activeTrack={activeTrack}
              accentClass={themeAccentStyle}
              accentHex={themeAccentHex}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              foldersList={folders}
              onToggleFolder={handleToggleFolder}
              onAddFolder={handleAddFolder}
              onAddToQueue={handleAddToQueue}
              onReplaceQueue={handleReplaceQueue}
            />
          )}
        </div>

        {/* C. RIGHT METADATA EDITOR FLOATING SIDEBAR PANEL */}
        {isMetaSidebarOpen ? (
          <MetaEditSidebar
            track={activeTrack}
            playlists={playlists}
            albums={albums}
            onClose={() => setIsMetaSidebarOpen(false)}
            onUpdateTrack={handleUpdateTrackMeta}
            onPlayTrack={handlePlayTrackDirectly}
            onAddToPlaylist={handleAddTrackToPlaylist}
            onCreatePlaylistTrigger={() => {
              setCreateType('playlist');
              setIsCreateOpen(true);
            }}
            accentClass={themeAccentStyle}
            themeMode={settings.themeMode}
            queue={queue}
            onPlayQueueTrack={(index) => {
              setCurrentQueueIndex(index);
              const selected = queue[index];
              if (selected) {
                setActiveTrack(selected);
                setIsPlaying(true);
                if (selected.type === 'video') {
                  setActiveTab('video');
                }
              }
            }}
            onRemoveFromQueue={(index) => {
              setQueue(prev => prev.filter((_, i) => i !== index));
            }}
            onClearQueue={() => {
              setQueue([]);
              setIsPlaying(false);
            }}
            currentQueueIndex={currentQueueIndex}
            initialTab={sidebarTab}
            currentTime={currentTime}
          />
        ) : (
          <button 
            id="expand-sidebar-vertical-btn"
            onClick={() => setIsMetaSidebarOpen(true)}
            className={`w-7 border-l flex flex-col items-center justify-center gap-4 py-8 cursor-pointer select-none transition-all duration-200 group/slip ${
              settings.themeMode === 'light' 
                ? 'bg-neutral-150 hover:bg-neutral-200 border-neutral-300 text-neutral-600 hover:text-black shadow-[-2px_0_5px_rgba(0,0,0,0.02)]' 
                : 'bg-[#121215]/95 hover:bg-[#18181F] border-neutral-800/80 text-neutral-400 hover:text-white shadow-[-3px_0_10px_rgba(0,0,0,0.15)]'
            }`}
            title="Mở Bảng thư viện & Hàng đợi (Bảng điều khiển)"
          >
            {/* Elegant double chevrons pointing left */}
            <div className="text-[#E95420] translate-y-2 font-mono text-[10px] font-bold group-hover/slip:-translate-x-0.5 transition-transform">
              &laquo;
            </div>
            
            {/* Writing vertical text */}
            <span 
              className="text-[9px] tracking-widest uppercase font-mono font-bold whitespace-nowrap"
              style={{
                writingMode: 'vertical-rl',
                textOrientation: 'mixed',
                transform: 'rotate(180deg)'
              }}
            >
              MỞ THƯ VIỆN & HÀNG ĐỢI
            </span>
            <div className="w-1.5 h-1.5 rounded-full bg-[#E95420] animate-pulse mt-2" />
          </button>
        )}
      </div>

      {/* D. AUDIO CONTROLLER BOTTOM PLAYER */}
      {activeTrack && (
        <AudioPlayerBar
          currentTrack={activeTrack}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          onNext={handleNextTrack}
          onPrev={handlePrevTrack}
          currentTime={currentTime}
          duration={duration}
          onSeek={(t) => {
            if (activeTrack?.type === 'video') {
              if (videoRef.current) {
                videoRef.current.currentTime = t;
              }
            } else {
              if (audioRef.current) {
                audioRef.current.currentTime = t;
              }
            }
            setCurrentTime(t);
          }}
          volume={volume}
          onVolumeChange={(v) => setVolume(v)}
          isMuted={isMuted}
          onToggleMute={() => setIsMuted(!isMuted)}
          shuffle={shuffle}
          onToggleShuffle={() => setShuffle(!shuffle)}
          repeatMode={repeatMode}
          onToggleRepeat={() => {
            if (repeatMode === 'none') setRepeatMode('all');
            else if (repeatMode === 'all') setRepeatMode('one');
            else setRepeatMode('none');
          }}
          onTriggerEQ={() => setIsEQOpen(true)}
          accentClass={themeAccentStyle}
          accentHex={themeAccentHex}
          queue={queue}
          onToggleQueueSidebar={handleToggleQueueSidebar}
          isQueueSidebarOpen={isMetaSidebarOpen && sidebarTab === 'queue'}
          onToggleLyricsSidebar={handleToggleLyricsSidebar}
          isLyricsSidebarOpen={isMetaSidebarOpen && sidebarTab === 'lyrics'}
        />
      )}

      {/* Floating Mini Video Player widget (Only active and rendering when current track is a video and we are on an audio or dashboard tab) */}
      {activeTrack?.type === 'video' && activeTab !== 'video' && (
        <VideoPlayerView
          track={activeTrack}
          onBack={() => setActiveTab('media')}
          accentClass={themeAccentStyle}
          videoRef={videoRef}
          onTimeUpdate={onVideoTimeUpdate}
          onLoadedMetadata={onVideoLoadedMetadata}
          onEnded={onVideoEnded}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          currentTime={currentTime}
          duration={duration}
          onSeek={(t) => {
            if (videoRef.current) {
              videoRef.current.currentTime = t;
            }
            setCurrentTime(t);
          }}
          volume={volume}
          onVolumeChange={(v) => setVolume(v)}
          isMuted={isMuted}
          onToggleMute={() => setIsMuted(!isMuted)}
          isMini={true}
          onMaximize={() => setActiveTab('video')}
        />
      )}

      {/* E. MODALS LIST WINDOWS */}
      {/* 1. EQ Settings Equalizer */}
      <EQModal
        isOpen={isEQOpen}
        onClose={() => setIsEQOpen(false)}
        eqSettings={eqSettings}
        onUpdateEQ={setEqSettings}
        accentClass={themeAccentStyle}
      />

      {/* 2. Create Album or Playlist modal */}
      <CreateModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        type={createType}
        onSubmit={handleCreateSubmit}
        accentClass={themeAccentStyle}
      />

      {/* 3. Folder sources scanning & OS directories manager popup */}
      <FolderScanModal
        isOpen={isFolderScanOpen}
        onClose={() => setIsFolderScanOpen(false)}
        foldersList={folders}
        onToggleFolder={handleToggleFolder}
        onAddFolder={handleAddFolder}
        onRemoveFolder={handleRemoveFolder}
        onScan={handleScanFoldersSim}
        accentClass={themeAccentStyle}
      />
    </UbuntuDesktop>
  );
}

