/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Track, Album, Playlist, SystemSettings, EQSettings } from '../types';
import { 
  Home, Folder, Disc, ListMusic, Heart, Film, Search, Settings, 
  Play, Plus, Grid, List, ChevronLeft, ChevronRight, MoreVertical, 
  Trash2, FolderSync, Star, User, Headphones, Clock, Info, CheckCircle2,
  FolderClosed, Hammer, PlusCircle, AlertCircle, SlidersHorizontal
} from 'lucide-react';

interface MainDashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tracks: Track[];
  albums: Album[];
  playlists: Playlist[];
  settings: SystemSettings;
  onUpdateSettings: (settings: SystemSettings) => void;
  onPlayTrack: (track: Track, contextTracks?: Track[]) => void;
  onTrackSelect: (track: Track, contextTracks?: Track[]) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddTrackToPlaylist: (trackId: string, playlistId: string) => void;
  onRemoveTrackFromPlaylist: (trackId: string, playlistId: string) => void;
  onTriggerCreateAlbum: () => void;
  onTriggerCreatePlaylist: () => void;
  onTriggerEQ: () => void;
  onScanFolders: () => void;
  activeTrack: Track | null;
  accentClass: string;
  accentHex: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  foldersList: Array<{ path: string; fileCount: number; enabled: boolean }>;
  onToggleFolder: (path: string) => void;
  onAddFolder: (path: string) => void;
  onAddToQueue?: (tracks: Track | Track[]) => void;
  onReplaceQueue?: (tracks: Track[], activeIndex?: number) => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({
  activeTab,
  setActiveTab,
  tracks,
  albums,
  playlists,
  settings,
  onUpdateSettings,
  onPlayTrack,
  onTrackSelect,
  onToggleFavorite,
  onAddTrackToPlaylist,
  onRemoveTrackFromPlaylist,
  onTriggerCreateAlbum,
  onTriggerCreatePlaylist,
  onTriggerEQ,
  onScanFolders,
  activeTrack,
  accentClass,
  accentHex,
  searchQuery,
  setSearchQuery,
  foldersList,
  onToggleFolder,
  onAddFolder,
  onAddToQueue,
  onReplaceQueue
}) => {
  // Navigation internal view memory (Zoomed in Album or Playlist view)
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);

  // Sorting & pagination states for Media Library list
  const [mediaSortKey, setMediaSortKey] = useState<'title' | 'artist' | 'duration' | 'fileSize' | 'dateAdded'>('title');
  const [mediaSortOrder, setMediaSortOrder] = useState<'asc' | 'desc'>('asc');
  const [mediaViewMode, setMediaViewMode] = useState<'list' | 'grid'>('list');
  const [mediaPage, setMediaPage] = useState(1);
  const mediaPerPage = 10;

  // Sorting & pagination states for Albums list
  const [albumSortKey, setAlbumSortKey] = useState<'name' | 'artist' | 'tracksCount' | 'year'>('name');
  const [albumSortOrder, setAlbumSortOrder] = useState<'asc' | 'desc'>('asc');
  const [albumViewMode, setAlbumViewMode] = useState<'grid' | 'list'>('grid');
  const [albumPage, setAlbumPage] = useState(1);
  const albumPerPage = 8;

  // Sorting & pagination states for Playlists list
  const [playlistSortKey, setPlaylistSortKey] = useState<'name' | 'tracksCount' | 'description'>('name');
  const [playlistSortOrder, setPlaylistSortOrder] = useState<'asc' | 'desc'>('asc');
  const [playlistViewMode, setPlaylistViewMode] = useState<'grid' | 'list' | 'group'>('grid');
  const [playlistPage, setPlaylistPage] = useState(1);
  const playlistPerPage = 8;

  // Sorting & pagination states for Favorites list
  const [favoriteSortKey, setFavoriteSortKey] = useState<'title' | 'artist' | 'album' | 'duration' | 'type'>('title');
  const [favoriteSortOrder, setFavoriteSortOrder] = useState<'asc' | 'desc'>('asc');
  const [favoriteViewMode, setFavoriteViewMode] = useState<'grid' | 'list' | 'group'>('grid');
  const [favoritePage, setFavoritePage] = useState(1);
  const favoritePerPage = 8;

  // Multi-folder scanning modal local helper
  const [newFolderName, setNewFolderName] = useState('');
  const [activeContextTrackId, setActiveContextTrackId] = useState<string | null>(null);
  const [searchViewMode, setSearchViewMode] = useState<'list' | 'grid'>('list');

  const activeAccentColor = settings.accentColor;

  const navigateToAlbum = (id: string) => {
    setSelectedAlbumId(id);
    setActiveTab('album_detail');
  };

  const navigateToPlaylist = (id: string) => {
    setSelectedPlaylistId(id);
    setActiveTab('playlist_detail');
  };

  const handleMediaSort = (key: typeof mediaSortKey) => {
    if (mediaSortKey === key) {
      setMediaSortOrder(mediaSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setMediaSortKey(key);
      setMediaSortOrder('asc');
    }
  };

  // Filter & Sort imported media files
  const filteredTracks = tracks.filter(t => {
    const q = searchQuery.toLowerCase();
    return t.title.toLowerCase().includes(q) || 
           t.artist.toLowerCase().includes(q) || 
           t.album.toLowerCase().includes(q) || 
           t.path.toLowerCase().includes(q);
  });

  const sortedTracks = [...filteredTracks].sort((a, b) => {
    let comparison = 0;
    if (mediaSortKey === 'title') comparison = a.title.localeCompare(b.title);
    else if (mediaSortKey === 'artist') comparison = a.artist.localeCompare(b.artist);
    else if (mediaSortKey === 'duration') comparison = a.duration - b.duration;
    else if (mediaSortKey === 'fileSize') comparison = parseFloat(a.fileSize) - parseFloat(b.fileSize);
    else if (mediaSortKey === 'dateAdded') comparison = a.dateAdded.localeCompare(b.dateAdded);

    return mediaSortOrder === 'asc' ? comparison : -comparison;
  });

  // Paginated Tracks output
  const mediaTotalPages = Math.ceil(sortedTracks.length / mediaPerPage) || 1;
  const paginatedTracks = sortedTracks.slice((mediaPage - 1) * mediaPerPage, mediaPage * mediaPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= mediaTotalPages) {
      setMediaPage(newPage);
    }
  };

  // Filter & Sort Albums
  const filteredAlbums = albums.filter(a => {
    const q = searchQuery.toLowerCase();
    return a.name.toLowerCase().includes(q) || 
           a.artist.toLowerCase().includes(q) || 
           (a.description || '').toLowerCase().includes(q);
  });

  const sortedAlbums = [...filteredAlbums].sort((a, b) => {
    let comparison = 0;
    if (albumSortKey === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (albumSortKey === 'artist') {
      comparison = a.artist.localeCompare(b.artist);
    } else if (albumSortKey === 'year') {
      comparison = (a.year || '').localeCompare(b.year || '');
    } else if (albumSortKey === 'tracksCount') {
      const aTracks = tracks.filter(t => t.album.toLowerCase() === a.name.toLowerCase()).length;
      const bTracks = tracks.filter(t => t.album.toLowerCase() === b.name.toLowerCase()).length;
      comparison = aTracks - bTracks;
    }
    return albumSortOrder === 'asc' ? comparison : -comparison;
  });

  const albumTotalPages = Math.ceil(sortedAlbums.length / albumPerPage) || 1;
  const paginatedAlbums = sortedAlbums.slice((albumPage - 1) * albumPerPage, albumPage * albumPerPage);

  const handleAlbumSort = (key: typeof albumSortKey) => {
    if (albumSortKey === key) {
      setAlbumSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setAlbumSortKey(key);
      setAlbumSortOrder('asc');
    }
    setAlbumPage(1);
  };

  // Filter & Sort Playlists
  const filteredPlaylists = playlists.filter(p => {
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || 
           (p.description || '').toLowerCase().includes(q);
  });

  const sortedPlaylists = [...filteredPlaylists].sort((a, b) => {
    let comparison = 0;
    if (playlistSortKey === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (playlistSortKey === 'tracksCount') {
      comparison = a.trackIds.length - b.trackIds.length;
    } else if (playlistSortKey === 'description') {
      comparison = (a.description || '').localeCompare(b.description || '');
    }
    return playlistSortOrder === 'asc' ? comparison : -comparison;
  });

  const playlistTotalPages = Math.ceil(sortedPlaylists.length / playlistPerPage) || 1;
  const paginatedPlaylists = sortedPlaylists.slice((playlistPage - 1) * playlistPerPage, playlistPage * playlistPerPage);

  const handlePlaylistSort = (key: typeof playlistSortKey) => {
    if (playlistSortKey === key) {
      setPlaylistSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setPlaylistSortKey(key);
      setPlaylistSortOrder('asc');
    }
    setPlaylistPage(1);
  };

  // Filter & Sort Favorites
  const baseFavorites = tracks.filter(t => t.isFavorite);

  const filteredFavorites = baseFavorites.filter(t => {
    const q = searchQuery.toLowerCase();
    return t.title.toLowerCase().includes(q) || 
           t.artist.toLowerCase().includes(q) || 
           t.album.toLowerCase().includes(q);
  });

  const sortedFavorites = [...filteredFavorites].sort((a, b) => {
    let comparison = 0;
    if (favoriteSortKey === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (favoriteSortKey === 'artist') {
      comparison = a.artist.localeCompare(b.artist);
    } else if (favoriteSortKey === 'album') {
      comparison = a.album.localeCompare(b.album);
    } else if (favoriteSortKey === 'duration') {
      comparison = a.duration - b.duration;
    } else if (favoriteSortKey === 'type') {
      comparison = a.type.localeCompare(b.type);
    }
    return favoriteSortOrder === 'asc' ? comparison : -comparison;
  });

  const favoriteTotalPages = Math.ceil(sortedFavorites.length / favoritePerPage) || 1;
  const paginatedFavorites = sortedFavorites.slice((favoritePage - 1) * favoritePerPage, favoritePage * favoritePerPage);

  const handleFavoriteSort = (key: typeof favoriteSortKey) => {
    if (favoriteSortKey === key) {
      setFavoriteSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setFavoriteSortKey(key);
      setFavoriteSortOrder('asc');
    }
    setFavoritePage(1);
  };

  const formatSecsToMins = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = Math.floor(secs % 60);
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  // Render Section 1: Homepage View
  const renderHome = () => {
    const favorites = tracks.filter(t => t.isFavorite);
    const recentScanned = [...tracks].sort((a,b) => b.dateAdded.localeCompare(a.dateAdded)).slice(0, 3);
    const audioCount = tracks.filter(t => t.type === 'audio').length;
    const videoCount = tracks.filter(t => t.type === 'video').length;

    return (
      <div className="space-y-6">
        {/* Ubuntu Welcome Hero Section */}
        <div className="rounded-lg p-5 bg-gradient-to-r from-purple-900/60 to-[#77216F]/40 border border-[#77216F]/50 shadow relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1.5 z-10 max-w-lg">
            <span className="text-[10px] font-mono uppercase bg-[#E95420] text-white px-2 py-0.5 rounded font-bold tracking-wider">LINUX GTK VIBE APPMENU</span>
            <h2 className="text-xl font-bold text-white font-sans tracking-tight">Chào mừng tới Vibe Media Player</h2>
            <p className="text-xs text-neutral-300 leading-relaxed font-sans">
              Ứng dụng nghe nhạc và trình chiếu video đỉnh cao trên Ubuntu GNOME. Tích hợp SQLite database, Equalizer 5 dải, chỉnh sửa thẻ ID3-Metadata mượt mà.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button 
                onClick={onScanFolders}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded font-medium shadow cursor-pointer transition ${accentClass}`}
              >
                <FolderSync size={13} className="animate-spin-slow" />
                <span>Quét toàn bộ thư mục</span>
              </button>
              <button 
                onClick={onTriggerEQ}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#2D2D2D] border border-neutral-700 hover:border-neutral-500 rounded text-neutral-200 transition"
              >
                <SlidersHorizontal size={13} />
                <span>Mở bộ chỉnh âm EQ</span>
              </button>
            </div>
          </div>
          <Headphones size={96} className="text-white/10 hidden sm:block pointer-events-none" />
        </div>

        {/* Dashboard quick numerical statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors duration-200">
            <div className="p-2.5 bg-orange-500/10 rounded-xl text-[#E95420]">
              <Headphones size={18} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">TRACK NHẠC</span>
              <span className="text-base font-bold text-white">{audioCount} bài hát</span>
            </div>
          </div>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors duration-200">
            <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-400">
              <Film size={18} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">VIDEO PHIM</span>
              <span className="text-base font-bold text-white">{videoCount} clip</span>
            </div>
          </div>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors duration-200">
            <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-500">
              <Heart size={18} fill="currentColor" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">DANH SÁCH THÍCH</span>
              <span className="text-base font-bold text-white">{favorites.length} mục yêu thích</span>
            </div>
          </div>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3 transition-colors duration-200">
            <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-400">
              <ListMusic size={18} />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">PLAYLIST</span>
              <span className="text-base font-bold text-white">{playlists.length} nhóm phát</span>
            </div>
          </div>
        </div>

        {/* Spotlidht Featured Albums Row */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Disc size={16} className="text-[#E95420] animate-spin-slow" />
              <h3 className="font-semibold text-sm text-neutral-200 tracking-tight font-sans">Album Nổi bật trên Ubuntu</h3>
            </div>
            <button onClick={() => setActiveTab('album')} className="text-xs text-[#E95420] hover:underline">Xem tất cả ({albums.length})</button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {albums.slice(0, 4).map(album => (
              <div 
                id={`featured-album-${album.id}`}
                key={album.id}
                onClick={() => navigateToAlbum(album.id)}
                className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-4 text-left transition duration-300 group cursor-pointer hover:border-white/10 font-sans"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl mb-3 shadow-md">
                  <img
                    src={album.coverUrl}
                    alt={album.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 referrer-policy='no-referrer'"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <div className="p-2 rounded-full bg-[#E95420] text-white">
                      <Play size={16} fill="white" className="ml-0.5" />
                    </div>
                  </div>
                </div>
                <h4 className="text-xs font-bold text-white truncate">{album.name}</h4>
                <p className="text-[10px] text-neutral-400 truncate mt-0.5">{album.artist}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Split layout: Favorites + Recently added scanned files */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Favorites List summary */}
          <div className="p-4 bg-neutral-900/30 rounded border border-neutral-800 space-y-3">
            <div className="flex justify-between items-center border-b border-neutral-850 pb-2">
              <div className="flex items-center gap-1.5">
                <Heart size={14} className="text-rose-500" fill="currentColor" />
                <span className="text-xs font-bold text-neutral-200">Danh mục Thích ({favorites.length})</span>
              </div>
              <button onClick={() => setActiveTab('favorites')} className="text-[10px] text-neutral-400 hover:text-white">Xem chi tiết</button>
            </div>

            <div className="space-y-1 max-h-[190px] overflow-y-auto">
              {favorites.length === 0 ? (
                <p className="text-xs text-neutral-500 italic py-4 text-center">Chưa có bài hát/video yêu thích. Nhấp trái tim để thêm nhanh.</p>
              ) : (
                favorites.slice(0, 4).map(track => (
                  <div
                    key={track.id}
                    onClick={() => onPlayTrack(track, favorites)}
                    className="flex justify-between items-center p-2 rounded text-xs bg-neutral-900/40 hover:bg-[#E95420]/10 border border-transparent hover:border-[#E95420]/15 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <img src={track.coverUrl} className="w-7 h-7 object-cover rounded shadow-xs referrer-policy='no-referrer'" alt="" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white truncate text-[11px]">{track.title}</p>
                        <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-550 ml-2">{formatSecsToMins(track.duration)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recently Added Scanned List */}
          <div className="p-4 bg-neutral-900/30 rounded border border-neutral-800 space-y-3">
            <div className="flex justify-between items-center border-b border-neutral-850 pb-2">
              <div className="flex items-center gap-1.5">
                <FolderSync size={14} className="text-[#E95420]" />
                <span className="text-xs font-bold text-neutral-200 font-mono">MỚI QUÉT TỪ THƯ MỤC</span>
              </div>
              <button onClick={() => setActiveTab('media')} className="text-[10px] text-neutral-400 hover:text-white">Đi tới thư viện</button>
            </div>

            <div className="space-y-1">
              {recentScanned.map(track => (
                <div
                  key={track.id}
                  onClick={() => onTrackSelect(track, recentScanned)}
                  className="flex justify-between items-center p-2 rounded text-xs bg-neutral-900/40 hover:bg-neutral-800/60 border border-transparent hover:border-neutral-700/50 cursor-pointer transition hover:text-white group"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[10px] bg-neutral-800 text-neutral-400 px-1 py-0.5 rounded font-mono uppercase">
                      {track.type}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-neutral-200 group-hover:text-white truncate text-[11px]">{track.title}</p>
                      <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-500 whitespace-nowrap ml-2">
                    {new Date(track.dateAdded).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Section 2: Media Library View
  const renderMedia = () => {
    return (
      <div className="space-y-4">
        {/* Filter, Search, Grid controls bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-neutral-900/40 p-3 rounded-lg border border-neutral-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-neutral-455 pr-1">Sắp xếp theo:</span>
            <button 
              id="sort-btn-title"
              onClick={() => handleMediaSort('title')}
              className={`px-2.5 py-1 text-xs border rounded-sm transition cursor-pointer ${mediaSortKey === 'title' ? 'bg-[#E95420]/15 text-white border-[#E95420]/40' : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'}`}
            >
              Tiêu đề {mediaSortKey === 'title' && (mediaSortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button 
              id="sort-btn-artist"
              onClick={() => handleMediaSort('artist')}
              className={`px-2.5 py-1 text-xs border rounded-sm transition cursor-pointer ${mediaSortKey === 'artist' ? 'bg-[#E95420]/15 text-white border-[#E95420]/40' : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'}`}
            >
              Ca Sĩ {mediaSortKey === 'artist' && (mediaSortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button 
              id="sort-btn-duration"
              onClick={() => handleMediaSort('duration')}
              className={`px-2.5 py-1 text-xs border rounded-sm transition cursor-pointer ${mediaSortKey === 'duration' ? 'bg-[#E95420]/15 text-white border-[#E95420]/40' : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'}`}
            >
              Thời lượng {mediaSortKey === 'duration' && (mediaSortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button 
              id="sort-btn-size"
              onClick={() => handleMediaSort('fileSize')}
              className={`px-2.5 py-1 text-xs border rounded-sm transition cursor-pointer ${mediaSortKey === 'fileSize' ? 'bg-[#E95420]/15 text-white border-[#E95420]/40' : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'}`}
            >
              Dung lượng {mediaSortKey === 'fileSize' && (mediaSortOrder === 'asc' ? '↑' : '↓')}
            </button>
          </div>

          {/* List vs Grid Layout switcher */}
          <div className="flex items-center gap-1.5 border-l border-neutral-820 pl-3">
            <button
              onClick={() => setMediaViewMode('list')}
              className={`p-1.5 rounded transition cursor-pointer ${mediaViewMode === 'list' ? 'text-white bg-neutral-800 border border-neutral-700' : 'text-neutral-500 hover:text-neutral-300'}`}
              title="Xem kiểu Danh sách"
            >
              <List size={14} />
            </button>
            <button
              onClick={() => setMediaViewMode('grid')}
              className={`p-1.5 rounded transition cursor-pointer ${mediaViewMode === 'grid' ? 'text-white bg-neutral-800 border border-neutral-700' : 'text-neutral-500 hover:text-neutral-300'}`}
              title="Xem kiểu Lưới ô vuông"
            >
              <Grid size={14} />
            </button>
          </div>
        </div>

        {/* Dynamic File Scan Notification */}
        <div className="p-3 bg-neutral-900/20 text-neutral-400 rounded-md border border-neutral-800/50 flex flex-col sm:flex-row gap-3 items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-sans">
            <CheckCircle2 size={14} className="text-[#E95420]" />
            <span>Đã đồng bộ hóa <strong>{sortedTracks.length}</strong> tệp tin từ các thư mục rà quét SQLite SQLite.</span>
          </div>
          <div className="flex gap-2">
            {sortedTracks.length > 0 && onReplaceQueue && (
              <button 
                onClick={() => onReplaceQueue(sortedTracks, 0)}
                className="text-[10px] uppercase font-bold text-white hover:underline flex items-center gap-1.5 border border-white/20 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 transition select-none cursor-pointer"
              >
                <Play size={10} fill="currentColor" className="mr-0.5" />
                <span>Nạp thay thế Hàng đợi phát ({sortedTracks.length})</span>
              </button>
            )}
            <button 
              onClick={onScanFolders}
              className="text-[10px] uppercase font-bold text-[#E95420] hover:underline flex items-center gap-1 border border-[#E95420]/25 px-2 py-1 rounded bg-[#E95420]/5 hover:bg-[#E95420]/10 transition select-none cursor-pointer"
            >
              <FolderSync size={10} />
              Quét thêm tệp tin
            </button>
          </div>
        </div>

        {/* Display modes */}
        {sortedTracks.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 bg-neutral-950/20 rounded border border-neutral-850">
            <AlertCircle size={24} className="mx-auto text-neutral-600 mb-2" />
            <p className="text-xs font-mono">Không tìm thấy bài hát hay video nào phù hợp với từ khóa.</p>
          </div>
        ) : mediaViewMode === 'list' ? (
          /* LIST VIEW MODE */
          <div className="bg-white/5 border border-white/5 rounded-xl max-h-[480px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-white/5 text-slate-400 font-mono text-[10px]">
                  <th className="p-3 text-center w-10">#</th>
                  <th className="p-3">TIÊU ĐỀ</th>
                  <th className="p-3">NGHỆ SĨ</th>
                  <th className="p-3">ALBUM</th>
                  <th className="p-3 hidden sm:table-cell">LOẠI FILE</th>
                  <th className="p-3 text-center w-16">L.NGHE</th>
                  <th className="p-3 text-right pr-6 w-24">THỜI LƯỢNG</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTracks.map((track, idx) => {
                  const isCurrent = activeTrack?.id === track.id;
                  const trackIndex = (mediaPage - 1) * mediaPerPage + idx + 1;
                  return (
                    <tr
                      id={`media-track-${track.id}`}
                      key={track.id}
                      onClick={() => onTrackSelect(track, sortedTracks)}
                      className={`border-b border-white/5 hover:bg-white/5 cursor-pointer transition duration-200 group ${
                        isCurrent ? 'bg-[#E95420]/10 text-white font-medium' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <td className="p-3 text-center text-neutral-500 font-mono">
                        {isCurrent ? (
                          <span className="text-[#E95420] text-[10px] font-bold">▶</span>
                        ) : (
                          trackIndex
                        )}
                      </td>
                      <td className="p-3 truncate max-w-[120px]">
                        <div className="flex items-center gap-2">
                          <img src={track.coverUrl} className="w-6 h-6 object-cover rounded referrer-policy='no-referrer'" alt="" />
                          <span className="font-semibold block truncate leading-tight">{track.title}</span>
                        </div>
                      </td>
                      <td className="p-3 truncate max-w-[100px] text-neutral-400">{track.artist}</td>
                      <td className="p-3 truncate max-w-[100px] text-neutral-400">{track.album}</td>
                      <td className="p-3 hidden sm:table-cell">
                        <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-mono ${
                          track.type === 'video' ? 'bg-orange-950/45 text-orange-400' : 'bg-neutral-800 text-neutral-450'
                        }`}>
                          {track.type}
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono text-neutral-400">{track.playCount}</td>
                      <td className="p-3 text-right font-mono pr-6">
                        <div className="flex justify-end items-center gap-2">
                          {onAddToQueue && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToQueue(track);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 text-sky-400 hover:text-sky-300 hover:scale-110 transition"
                              title="Thêm vào hàng đợi phát nhạc"
                            >
                              <PlusCircle size={13} />
                            </button>
                          )}
                          <button 
                            id={`heart-toggle-${track.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(track.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-rose-550 hover:scale-110 transition"
                          >
                            <Star size={11} fill={track.isFavorite ? 'currentColor' : 'none'} className="text-amber-500" />
                          </button>
                          <span className="text-neutral-500 text-[10px] group-hover:text-neutral-305">{formatSecsToMins(track.duration)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* GRID VIEW MODE */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {paginatedTracks.map((track) => {
              const isCurrent = activeTrack?.id === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => onTrackSelect(track, sortedTracks)}
                  className={`p-3 bg-neutral-900/40 rounded border hover:border-neutral-700 hover:bg-neutral-800/40 cursor-pointer transition duration-300 relative group font-sans ${
                    isCurrent ? 'ring-1 ring-[#E95420]/50 border-neutral-800' : 'border-neutral-800'
                  }`}
                >
                  <div className="relative aspect-square rounded overflow-hidden mb-2 shadow flex-shrink-0">
                    <img src={track.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition referrer-policy='no-referrer'" alt="" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrack(track, sortedTracks);
                      }}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    >
                      <div className="p-2 bg-[#E95420] text-white rounded-full">
                        <Play size={12} fill="white" className="ml-0.5" />
                      </div>
                    </button>
                    {onAddToQueue && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToQueue(track);
                        }}
                        className="absolute top-2 left-2 p-1.5 rounded-full bg-black/60 border border-neutral-700/30 text-sky-400 opacity-0 group-hover:opacity-100 transition hover:scale-115"
                        title="Thêm vào hàng đợi phát"
                      >
                        <PlusCircle size={11} />
                      </button>
                    )}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(track.id);
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 border border-neutral-700/30 text-amber-500 opacity-0 group-hover:opacity-100 transition"
                    >
                      <Star size={11} fill={track.isFavorite ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate">{track.title}</h4>
                  <p className="text-[10px] text-neutral-400 mt-0.5 truncate">{track.artist}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination bar widgets */}
        {sortedTracks.length > 5 && (
          <div className="flex justify-between items-center bg-neutral-900/30 p-2.5 rounded border border-neutral-805 font-mono text-[10px] text-neutral-450 select-none">
            <span>Hiển thị tệp tin {((mediaPage - 1) * mediaPerPage) + 1} - {Math.min(mediaPage * mediaPerPage, sortedTracks.length)} của {sortedTracks.length}</span>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(mediaPage - 1)}
                disabled={mediaPage === 1}
                className="p-1 px-2 rounded border border-neutral-800 hover:border-neutral-600 disabled:opacity-30 disabled:hover:border-neutral-800 bg-[#252525]"
              >
                Trang trước
              </button>
              <span className="text-neutral-300">Trang {mediaPage} / {mediaTotalPages}</span>
              <button
                onClick={() => handlePageChange(mediaPage + 1)}
                disabled={mediaPage === mediaTotalPages}
                className="p-1 px-2 rounded border border-neutral-800 hover:border-neutral-600 disabled:opacity-30 disabled:hover:border-neutral-800 bg-[#252525]"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Section 3: Albums List View
  const renderAlbum = () => {
    // Group albums by artist
    const groupedByArtist: { [key: string]: Album[] } = {};
    filteredAlbums.forEach(album => {
      const artistKey = album.artist || 'Unknown Artist';
      if (!groupedByArtist[artistKey]) {
        groupedByArtist[artistKey] = [];
      }
      groupedByArtist[artistKey].push(album);
    });

    return (
      <div className="space-y-4">
        {/* Controls Toolbar for Albums section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-[#2D2D2D]/60 rounded-lg border border-neutral-800/80">
          {/* View Modes (Grid / List / Group) */}
          <div className="flex items-center gap-1.5 bg-neutral-900/55 p-1 rounded border border-neutral-800 shrink-0">
            <span className="text-[10px] text-neutral-400 font-mono px-2 uppercase">Hiển thị:</span>
            <button
              onClick={() => { setAlbumViewMode('grid'); setAlbumPage(1); }}
              className={`p-1.5 rounded transition ${albumViewMode === 'grid' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Dạng Lưới (Grid)"
            >
              <Grid size={13} />
            </button>
            <button
              onClick={() => { setAlbumViewMode('list'); setAlbumPage(1); }}
              className={`p-1.5 rounded transition ${albumViewMode === 'list' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Dạng Danh sách (List)"
            >
              <List size={13} />
            </button>
            <button
              onClick={() => { setAlbumViewMode('group' as any); setAlbumPage(1); }}
              className={`p-1.5 rounded transition ${albumViewMode === 'group' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Nhóm theo Nghệ sĩ (Group by Artist)"
            >
              <FolderClosed size={13} />
            </button>
          </div>

          {/* Sorting controls */}
          {albumViewMode !== 'group' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] text-neutral-400 font-mono uppercase">Sắp xếp:</span>
              {(['name', 'artist', 'tracksCount', 'year'] as const).map((key) => {
                const isActive = albumSortKey === key;
                const labels = { name: 'Tên', artist: 'Nghệ sĩ', tracksCount: 'Số bài', year: 'Năm' };
                return (
                  <button
                    key={key}
                    onClick={() => handleAlbumSort(key)}
                    className={`px-2.5 py-1 rounded transition text-[11px] font-sans border ${
                      isActive 
                        ? 'bg-[#E95420]/10 border-[#E95420]/30 text-white font-medium' 
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {labels[key]} {isActive && (albumSortOrder === 'asc' ? '▲' : '▼')}
                  </button>
                );
              })}
            </div>
          )}

          {albumViewMode === 'group' && (
            <div className="text-xs text-neutral-400 font-sans italic">
              Đang nhóm toàn bộ album theo Nghệ sĩ / Ca sĩ thể hiện
            </div>
          )}

          {/* Action button */}
          <button
            onClick={onTriggerCreateAlbum}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded font-medium shadow transition hover:opacity-90 shrink-0 ${accentClass}`}
          >
            <Plus size={12} />
            <span>Thêm Album mới</span>
          </button>
        </div>

        {/* View Mode content display */}
        {filteredAlbums.length === 0 ? (
          <div className="p-12 text-center text-xs text-neutral-500 bg-neutral-950/25 rounded border border-neutral-800 border-dashed">
            Không tìm thấy album nào phù hợp với tìm kiếm / bộ lọc.
          </div>
        ) : albumViewMode === 'grid' ? (
          /* Grid View */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {paginatedAlbums.map((album) => {
              const albumTracks = tracks.filter(t => t.album.toLowerCase() === album.name.toLowerCase());
              return (
                <div
                  key={album.id}
                  onClick={() => navigateToAlbum(album.id)}
                  className="p-3 bg-neutral-900/40 rounded border border-neutral-800 hover:border-neutral-700/80 cursor-pointer transition duration-300 hover:bg-[#202020] text-left group"
                >
                  <div className="relative aspect-square rounded overflow-hidden mb-3 shadow border border-neutral-800">
                    <img src={album.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition" alt="" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-xs font-semibold font-mono bg-[#E95420] text-white px-3 py-1 rounded shadow-md">XEM ALBUM</span>
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate uppercase font-sans tracking-wide">{album.name}</h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">Bởi: {album.artist}</p>
                  <span className="text-[9px] font-mono text-neutral-500 block mt-2">{albumTracks.length} tracks &bull; {album.year}</span>
                </div>
              );
            })}
          </div>
        ) : albumViewMode === 'list' ? (
          /* List View Table */
          <div className="overflow-x-auto bg-neutral-900/15 rounded-lg border border-neutral-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800/80 text-neutral-400 bg-neutral-900/50">
                  <th className="p-3 pl-4 font-mono font-bold tracking-wider">ẢNH BÌA</th>
                  <th className="p-3 font-mono font-bold tracking-wider">TÊN ALBUM</th>
                  <th className="p-3 font-mono font-bold tracking-wider">NGHỆ SĨ</th>
                  <th className="p-3 font-mono font-bold tracking-wider">NĂM</th>
                  <th className="p-3 font-mono font-bold tracking-wider text-center">SỐ BÀI HÁT</th>
                  <th className="p-3 pr-4 text-right">QUẢN LÝ</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAlbums.map((album) => {
                  const albumTracks = tracks.filter(t => t.album.toLowerCase() === album.name.toLowerCase());
                  return (
                    <tr
                      key={album.id}
                      onClick={() => navigateToAlbum(album.id)}
                      className="border-b border-white/5 hover:bg-neutral-800/25 cursor-pointer transition duration-150"
                    >
                      <td className="p-3 pl-4">
                        <img src={album.coverUrl} className="w-9 h-9 object-cover rounded shadow border border-neutral-800" alt="" referrerPolicy="no-referrer" />
                      </td>
                      <td className="p-3 text-white font-semibold font-sans">{album.name}</td>
                      <td className="p-3 text-neutral-300">{album.artist}</td>
                      <td className="p-3 text-neutral-400 font-mono">{album.year}</td>
                      <td className="p-3 text-center text-neutral-400 font-mono font-bold">{albumTracks.length} tệp tin nhạc</td>
                      <td className="p-3 pr-4 text-right">
                        <span className="text-[9px] bg-[#E95420]/15 text-[#E95420] border border-[#E95420]/25 px-2.5 py-1 rounded hover:bg-[#E95420] hover:text-white transition font-mono uppercase font-bold">
                          KHAI THÁC
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Group View by Artist */
          <div className="space-y-6">
            {Object.keys(groupedByArtist).map((artistKey) => {
              const artistAlbums = groupedByArtist[artistKey];
              return (
                <div key={artistKey} className="space-y-3">
                  <h3 className="text-xs font-semibold text-neutral-300 font-mono uppercase flex items-center gap-2 border-b border-neutral-800/80 pb-1.5 pl-1">
                    <span className="w-1.5 h-3 bg-[#E95420] rounded-xs"></span>
                    <span>Nghệ sĩ: {artistKey}</span>
                    <span className="text-[10px] text-neutral-500 font-normal">({artistAlbums.length} Album hiện có)</span>
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {artistAlbums.map((album) => {
                      const albumTracks = tracks.filter(t => t.album.toLowerCase() === album.name.toLowerCase());
                      return (
                        <div
                          key={album.id}
                          onClick={() => navigateToAlbum(album.id)}
                          className="p-3 bg-neutral-900/40 rounded border border-neutral-800 hover:border-neutral-700/80 cursor-pointer transition duration-300 hover:bg-[#202020] text-left group"
                        >
                          <div className="relative aspect-square rounded overflow-hidden mb-3 shadow border border-neutral-800">
                            <img src={album.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition" alt="" referrerPolicy="no-referrer" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <span className="text-xs font-semibold font-mono bg-[#E95420] text-white px-2.5 py-1 rounded shadow-md">CHI TIẾT</span>
                            </div>
                          </div>
                          <h4 className="text-xs font-bold text-white truncate uppercase font-sans tracking-wide">{album.name}</h4>
                          <span className="text-[9px] font-mono text-neutral-500 block mt-2">{albumTracks.length} song tracks &bull; {album.year}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Album Pagination controls */}
        {albumViewMode !== 'group' && albumTotalPages > 1 && (
          <div className="flex justify-between items-center bg-neutral-900/35 p-3 rounded-lg border border-neutral-850 text-xs font-mono">
            <span className="text-neutral-500">
              Trang {albumPage}/{albumTotalPages} (Hiển thị {paginatedAlbums.length} trong {filteredAlbums.length} album)
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setAlbumPage(prev => Math.max(1, prev - 1))}
                disabled={albumPage === 1}
                className="px-2.5 py-1 text-[11px] rounded border border-neutral-800 bg-[#252525] text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Trang trước
              </button>
              
              {Array.from({ length: albumTotalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAlbumPage(p)}
                  className={`px-2.5 py-1 text-[11px] rounded border transition cursor-pointer ${
                    albumPage === p 
                      ? 'bg-[#E95420] border-[#E95420] text-white font-bold' 
                      : 'border-neutral-800 bg-[#252525] text-neutral-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setAlbumPage(prev => Math.min(albumTotalPages, prev + 1))}
                disabled={albumPage === albumTotalPages}
                className="px-2.5 py-1 text-[11px] rounded border border-neutral-800 bg-[#252525] text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Section 4: Playlists View
  const renderPlaylist = () => {
    // Group playlists by tracks count category
    const groupedPlaylists: { [key: string]: Playlist[] } = {
      'Chưa có bài hát (0 bài)': [],
      'Danh sách bài vừa & ngắn (1 - 5 bài)': [],
      'Danh sách tuyển tập & dài (6+ bài)': []
    };
    filteredPlaylists.forEach(p => {
      const len = p.trackIds.length;
      if (len === 0) {
        groupedPlaylists['Chưa có bài hát (0 bài)'].push(p);
      } else if (len <= 5) {
        groupedPlaylists['Danh sách bài vừa & ngắn (1 - 5 bài)'].push(p);
      } else {
        groupedPlaylists['Danh sách tuyển tập & dài (6+ bài)'].push(p);
      }
    });

    return (
      <div className="space-y-4">
        {/* Controls Toolbar for Playlists section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-[#2D2D2D]/60 rounded-lg border border-neutral-800/80">
          {/* View Modes (Grid / List / Group) */}
          <div className="flex items-center gap-1.5 bg-neutral-900/55 p-1 rounded border border-neutral-800 shrink-0">
            <span className="text-[10px] text-neutral-400 font-mono px-2 uppercase">Hiển thị:</span>
            <button
              onClick={() => { setPlaylistViewMode('grid'); setPlaylistPage(1); }}
              className={`p-1.5 rounded transition ${playlistViewMode === 'grid' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Dạng Lưới (Grid)"
            >
              <Grid size={13} />
            </button>
            <button
              onClick={() => { setPlaylistViewMode('list'); setPlaylistPage(1); }}
              className={`p-1.5 rounded transition ${playlistViewMode === 'list' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Dạng Danh sách (List)"
            >
              <List size={13} />
            </button>
            <button
              onClick={() => { setPlaylistViewMode('group'); setPlaylistPage(1); }}
              className={`p-1.5 rounded transition ${playlistViewMode === 'group' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Nhóm theo Số lượng bản hát (Group by Length)"
            >
              <FolderClosed size={13} />
            </button>
          </div>

          {/* Sorting controls */}
          {playlistViewMode !== 'group' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] text-neutral-400 font-mono uppercase">Sắp xếp:</span>
              {(['name', 'tracksCount', 'description'] as const).map((key) => {
                const isActive = playlistSortKey === key;
                const labels = { name: 'Tên Playlist', tracksCount: 'Số bài hát', description: 'Chi tiết mô tả' };
                return (
                  <button
                    key={key}
                    onClick={() => handlePlaylistSort(key)}
                    className={`px-2.5 py-1 rounded transition text-[11px] font-sans border ${
                      isActive 
                        ? 'bg-[#E95420]/10 border-[#E95420]/30 text-white font-medium' 
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {labels[key]} {isActive && (playlistSortOrder === 'asc' ? '▲' : '▼')}
                  </button>
                );
              })}
            </div>
          )}

          {playlistViewMode === 'group' && (
            <div className="text-xs text-neutral-400 font-sans italic">
              Đang phân nhóm danh sách phát tự sinh theo quy mô tệp tin nhạc nạp
            </div>
          )}

          {/* Action button */}
          <button
            onClick={onTriggerCreatePlaylist}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs text-white rounded font-medium shadow transition hover:opacity-90 shrink-0 ${accentClass}`}
          >
            <Plus size={12} />
            <span>Tạo Playlist phát mới</span>
          </button>
        </div>

        {/* View Mode content display */}
        {filteredPlaylists.length === 0 ? (
          <div className="p-12 text-center text-xs text-neutral-500 bg-neutral-950/25 rounded border border-neutral-800 border-dashed">
            Không tìm thấy playlist nào phù hợp với tìm kiếm / bộ lọc.
          </div>
        ) : playlistViewMode === 'grid' ? (
          /* Grid View */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {paginatedPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => navigateToPlaylist(playlist.id)}
                className="p-3 bg-neutral-900/40 rounded border border-neutral-800 hover:border-neutral-700 hover:bg-[#202020] text-left cursor-pointer transition-all duration-300 group"
              >
                <div className="relative aspect-square rounded overflow-hidden mb-3 shadow border border-neutral-800">
                  <img src={playlist.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition" alt="" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-xs font-semibold font-mono bg-[#E95420] text-white px-3 py-1 rounded shadow">MỞ PLAYLIST</span>
                  </div>
                </div>
                <h4 className="text-xs font-bold text-white truncate font-sans">{playlist.name}</h4>
                <p className="text-[10px] text-neutral-400 truncate mt-0.5 leading-relaxed">{playlist.description || "Không có ghi mô tả."}</p>
                <span className="text-[9px] font-mono text-neutral-500 mt-2 block">{playlist.trackIds.length} tệp được lưu</span>
              </div>
            ))}
          </div>
        ) : playlistViewMode === 'list' ? (
          /* List View Table */
          <div className="overflow-x-auto bg-neutral-900/15 rounded-lg border border-neutral-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800/80 text-neutral-400 bg-neutral-900/50">
                  <th className="p-3 pl-4 font-mono font-bold tracking-wider">ẢNH ĐỒNG BỘ</th>
                  <th className="p-3 font-mono font-bold tracking-wider">TÊN PLAYLIST</th>
                  <th className="p-3 font-mono font-bold tracking-wider">MÔ TẢ CHI TIẾT</th>
                  <th className="p-3 font-mono font-bold tracking-wider text-center">BẢN NHẠC NẠP</th>
                  <th className="p-3 pr-4 text-right">TÁC VỤ</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPlaylists.map((playlist) => (
                  <tr
                    key={playlist.id}
                    onClick={() => navigateToPlaylist(playlist.id)}
                    className="border-b border-white/5 hover:bg-neutral-800/25 cursor-pointer transition duration-150"
                  >
                    <td className="p-3 pl-4">
                      <img src={playlist.coverUrl} className="w-9 h-9 object-cover rounded shadow border border-neutral-800" alt="" referrerPolicy="no-referrer" />
                    </td>
                    <td className="p-3 text-white font-semibold font-sans">{playlist.name}</td>
                    <td className="p-3 text-neutral-400 max-w-[200px] truncate">{playlist.description || "Không có mô tả"}</td>
                    <td className="p-3 text-center text-neutral-400 font-mono font-bold">{playlist.trackIds.length} tệp âm nhạc</td>
                    <td className="p-3 pr-4 text-right">
                      <span className="text-[9px] bg-[#E95420]/15 text-[#E95420] border border-[#E95420]/25 px-2.5 py-1 rounded hover:bg-[#E95420] hover:text-white transition font-mono uppercase font-bold">
                        ĐỂ XEM
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Group View by Tracks count category */
          <div className="space-y-6">
            {Object.keys(groupedPlaylists).map((groupName) => {
              const currentGroupPlaylists = groupedPlaylists[groupName];
              if (currentGroupPlaylists.length === 0) return null;
              return (
                <div key={groupName} className="space-y-3">
                  <h3 className="text-xs font-semibold text-neutral-300 font-mono uppercase flex items-center gap-2 border-b border-neutral-800/80 pb-1.5 pl-1">
                    <span className="w-1.5 h-3 bg-[#E95420] rounded-xs"></span>
                    <span>Quy mô: {groupName}</span>
                    <span className="text-[10px] text-neutral-500 font-normal">({currentGroupPlaylists.length} Playlist)</span>
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {currentGroupPlaylists.map((playlist) => (
                      <div
                        key={playlist.id}
                        onClick={() => navigateToPlaylist(playlist.id)}
                        className="p-3 bg-neutral-900/40 rounded border border-neutral-800 hover:border-neutral-700/80 cursor-pointer transition duration-300 hover:bg-[#202020] text-left group"
                      >
                        <div className="relative aspect-square rounded overflow-hidden mb-3 shadow border border-neutral-800">
                          <img src={playlist.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition" alt="" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="text-xs font-semibold font-mono bg-[#E95420] text-white px-2.5 py-1 rounded shadow-md">XEM DANH SÁCH</span>
                          </div>
                        </div>
                        <h4 className="text-xs font-bold text-white truncate uppercase font-sans tracking-wide">{playlist.name}</h4>
                        <span className="text-[9px] font-mono text-neutral-500 block mt-2">{playlist.trackIds.length} tệp đang nạp</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination controls for Playlists */}
        {playlistViewMode !== 'group' && playlistTotalPages > 1 && (
          <div className="flex justify-between items-center bg-neutral-900/35 p-3 rounded-lg border border-neutral-850 text-xs font-mono">
            <span className="text-neutral-500">
              Trang {playlistPage}/{playlistTotalPages} (Hiển thị {paginatedPlaylists.length} trong {filteredPlaylists.length} danh mục phát)
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setPlaylistPage(prev => Math.max(1, prev - 1))}
                disabled={playlistPage === 1}
                className="px-2.5 py-1 text-[11px] rounded border border-neutral-800 bg-[#252525] text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Trang trước
              </button>
              
              {Array.from({ length: playlistTotalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlaylistPage(p)}
                  className={`px-2.5 py-1 text-[11px] rounded border transition cursor-pointer ${
                    playlistPage === p 
                      ? 'bg-[#E95420] border-[#E95420] text-white font-bold' 
                      : 'border-neutral-800 bg-[#252525] text-neutral-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setPlaylistPage(prev => Math.min(playlistTotalPages, prev + 1))}
                disabled={playlistPage === playlistTotalPages}
                className="px-2.5 py-1 text-[11px] rounded border border-neutral-800 bg-[#252525] text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Section 5: Favorites View
  const renderFavorites = () => {
    // Group favorites by artist
    const groupedByArtist: { [key: string]: Track[] } = {};
    filteredFavorites.forEach(track => {
      const artistKey = track.artist || 'Chưa rõ nghệ sĩ';
      if (!groupedByArtist[artistKey]) {
        groupedByArtist[artistKey] = [];
      }
      groupedByArtist[artistKey].push(track);
    });

    return (
      <div className="space-y-4">
        {/* Controls Toolbar for Favorites section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-[#2D2D2D]/60 rounded-lg border border-neutral-800/80">
          
          {/* View Modes (Grid / List / Group) */}
          <div className="flex items-center gap-1.5 bg-neutral-900/55 p-1 rounded border border-neutral-800 shrink-0">
            <span className="text-[10px] text-neutral-400 font-mono px-2 uppercase">Hiển thị:</span>
            <button
              onClick={() => { setFavoriteViewMode('grid'); setFavoritePage(1); }}
              className={`p-1.5 rounded transition ${favoriteViewMode === 'grid' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Dạng Lưới (Grid)"
            >
              <Grid size={13} />
            </button>
            <button
              onClick={() => { setFavoriteViewMode('list'); setFavoritePage(1); }}
              className={`p-1.5 rounded transition ${favoriteViewMode === 'list' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Dạng Danh sách (List)"
            >
              <List size={13} />
            </button>
            <button
              onClick={() => { setFavoriteViewMode('group'); setFavoritePage(1); }}
              className={`p-1.5 rounded transition ${favoriteViewMode === 'group' ? 'bg-[#E95420] text-white' : 'text-neutral-400 hover:text-white hover:bg-neutral-800'}`}
              title="Nhóm theo Nghệ sĩ (Group by Artist)"
            >
              <FolderClosed size={13} />
            </button>
          </div>

          {/* Sorting controls */}
          {favoriteViewMode !== 'group' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] text-neutral-400 font-mono uppercase">Sắp xếp:</span>
              {(['title', 'artist', 'album', 'duration', 'type'] as const).map((key) => {
                const isActive = favoriteSortKey === key;
                const labels = { title: 'Tên bài', artist: 'Nghệ sĩ', album: 'Album', duration: 'Thời lượng', type: 'Định dạng' };
                return (
                  <button
                    key={key}
                    onClick={() => handleFavoriteSort(key)}
                    className={`px-2.5 py-1 rounded transition text-[11px] font-sans border ${
                      isActive 
                        ? 'bg-[#E95420]/10 border-[#E95420]/30 text-white font-medium' 
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {labels[key]} {isActive && (favoriteSortOrder === 'asc' ? '▲' : '▼')}
                  </button>
                );
              })}
            </div>
          )}

          {favoriteViewMode === 'group' && (
            <div className="text-xs text-neutral-400 font-sans italic">
              Đang phân nhóm các ca khúc yêu thích theo Nghệ sĩ/Ca sĩ thể hiện
            </div>
          )}

          <div className="flex gap-2">
            {baseFavorites.length > 0 && onAddToQueue && (
              <button 
                onClick={(e) => { e.stopPropagation(); onAddToQueue(baseFavorites); }}
                className="text-[10px] uppercase font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 border border-sky-950/30 px-2.5 py-1 rounded bg-sky-950/15 hover:bg-sky-900/30 transition select-none cursor-pointer"
                title="Thêm các bài hát yêu thích vào cuối hàng đợi phát"
              >
                <PlusCircle size={10} className="mr-0.5" />
                <span>Thêm hàng đợi ({baseFavorites.length})</span>
              </button>
            )}
            {baseFavorites.length > 0 && onReplaceQueue && (
              <button 
                onClick={(e) => { e.stopPropagation(); onReplaceQueue(baseFavorites, 0); }}
                className="text-[10px] uppercase font-bold text-white hover:text-orange-300 flex items-center gap-1 border border-neutral-750 px-2.5 py-1 rounded bg-neutral-900/60 hover:bg-neutral-800 transition select-none cursor-pointer"
                title="Thay thế hàng đợi phát bằng danh mục yêu thích"
              >
                <Play size={10} fill="white" className="mr-0.5" />
                <span>Nạp hàng đợi</span>
              </button>
            )}
            <div className="text-[11px] text-neutral-500 font-sans max-md:hidden flex items-center pl-2 border-l border-neutral-800">
              Đã thích: <strong>{baseFavorites.length}</strong> tệp tin nhạc
            </div>
          </div>
        </div>

        {/* View Mode content display */}
        {baseFavorites.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 bg-neutral-900/20 rounded border border-neutral-800">
            <Heart size={24} className="mx-auto text-neutral-650 opacity-40 mb-2 animate-pulse" />
            <p className="text-xs font-mono">Chưa tìm thấy tệp tin được gắn nhãn yêu thích nào cả.</p>
            <p className="text-[10px] text-neutral-600 mt-1 font-sans">Nhấp vào biểu tượng trái tim bên cạnh các bài hát ở danh mục để lưu vào thư mục này.</p>
          </div>
        ) : filteredFavorites.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 bg-neutral-950/25 rounded border border-neutral-800 border-dashed">
            Không tìm thấy bài hát yêu thích nào phù hợp với tìm kiếm / bộ lọc.
          </div>
        ) : favoriteViewMode === 'grid' ? (
          /* Grid View Cards for Favorites */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {paginatedFavorites.map((track) => (
              <div
                key={track.id}
                onClick={() => onTrackSelect(track, baseFavorites)}
                className="p-3 bg-neutral-900/40 rounded border border-neutral-800 hover:border-neutral-700/80 cursor-pointer transition duration-300 hover:bg-[#202020] text-left group flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square rounded overflow-hidden mb-3 shadow border border-neutral-800">
                    <img src={track.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition" alt="" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-[#E95420] text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-all duration-300">
                        <Play size={18} fill="currentColor" className="ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate font-sans tracking-wide">{track.title}</h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">Bởi: {track.artist}</p>
                </div>
                
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-neutral-850">
                  <span className="text-[9px] font-mono text-neutral-500">{track.type.toUpperCase()} &bull; {formatSecsToMins(track.duration)}</span>
                  <div className="flex items-center gap-1.5">
                    {onAddToQueue && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToQueue(track);
                        }}
                        className="p-1 text-sky-400 hover:scale-115 transition hover:text-sky-300"
                        title="Thêm vào hàng đợi phát nhạc"
                      >
                        <PlusCircle size={12} />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(track.id);
                      }}
                      className="p-1.5 text-rose-500 hover:scale-115 transition hover:text-rose-450"
                      title="Xóa ra khỏi mục yêu thích"
                    >
                      <Heart size={13} fill="currentColor" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : favoriteViewMode === 'list' ? (
          /* Table list view */
          <div className="overflow-x-auto bg-neutral-900/15 rounded-lg border border-neutral-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800/80 text-neutral-400 bg-neutral-900/50">
                  <th className="p-3 pl-4 font-mono font-bold tracking-wider">ẢNH</th>
                  <th className="p-3 font-mono font-bold tracking-wider">TIÊU ĐỀ</th>
                  <th className="p-3 font-mono font-bold tracking-wider">NGHỆ SĨ</th>
                  <th className="p-3 font-mono font-bold tracking-wider">ALBUM</th>
                  <th className="p-3 font-mono font-bold tracking-wider text-center">ĐỊNH DẠNG</th>
                  <th className="p-3 font-mono font-bold tracking-wider text-center">THỜI LƯỢNG</th>
                  <th className="p-3 pr-4 text-right">BỎ THÍCH</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFavorites.map((track) => (
                  <tr
                    key={track.id}
                    onClick={() => onTrackSelect(track, baseFavorites)}
                    className="border-b border-white/5 hover:bg-neutral-800/25 cursor-pointer transition duration-150"
                  >
                    <td className="p-3 pl-4">
                      <img src={track.coverUrl} className="w-8 h-8 object-cover rounded shadow border border-neutral-800" alt="" referrerPolicy="no-referrer" />
                    </td>
                    <td className="p-3 text-white font-semibold font-sans">{track.title}</td>
                    <td className="p-3 text-neutral-300">{track.artist}</td>
                    <td className="p-3 text-neutral-400 font-mono italic">{track.album}</td>
                    <td className="p-3 text-center">
                      <span className="text-[9px] bg-neutral-800 border border-neutral-750 text-neutral-400 px-1.5 py-0.5 rounded font-mono uppercase">
                        {track.type}
                      </span>
                    </td>
                    <td className="p-3 text-center text-neutral-400 font-mono">{formatSecsToMins(track.duration)}</td>
                    <td className="p-3 pr-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {onAddToQueue && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToQueue(track);
                            }}
                            className="p-1 text-sky-400 hover:text-sky-300 hover:scale-110 transition"
                            title="Thêm vào hàng đợi phát nhạc"
                          >
                            <PlusCircle size={13} />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(track.id);
                          }}
                          className="p-1.5 text-rose-500 hover:text-red-400 hover:scale-110 transition"
                          title="Bỏ thích"
                        >
                          <Heart size={13} fill="currentColor" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Group View by Artist */
          <div className="space-y-6">
            {Object.keys(groupedByArtist).map((artistKey) => {
              const artistTracks = groupedByArtist[artistKey];
              return (
                <div key={artistKey} className="space-y-3">
                  <h3 className="text-xs font-semibold text-neutral-300 font-mono uppercase flex items-center gap-2 border-b border-neutral-800/80 pb-1.5 pl-1">
                    <span className="w-1.5 h-3 bg-[#E95420] rounded-xs"></span>
                    <span>Nghệ sĩ: {artistKey}</span>
                    <span className="text-[10px] text-neutral-500 font-normal">({artistTracks.length} bài hát thích)</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {artistTracks.map((track) => (
                      <div
                        key={track.id}
                        onClick={() => onTrackSelect(track, baseFavorites)}
                        className="flex items-center justify-between p-3 rounded bg-neutral-900/35 border border-neutral-810 hover:border-[#E95420]/30 hover:bg-[#E95420]/5 cursor-pointer transition text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <img src={track.coverUrl} className="w-9 h-9 object-cover rounded shadow border border-neutral-800" alt="" referrerPolicy="no-referrer" />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-white truncate font-sans text-xs">{track.title}</p>
                            <p className="text-[10px] text-neutral-400 truncate">{track.album}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                          <span className="text-[10px] text-neutral-500 font-mono">
                            {formatSecsToMins(track.duration)}
                          </span>
                          {onAddToQueue && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToQueue(track);
                              }}
                              className="p-1 text-sky-400 hover:text-sky-300 hover:scale-115 transition"
                              title="Thêm vào hàng đợi phát nhạc"
                            >
                              <PlusCircle size={12} />
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(track.id);
                            }}
                            className="p-1.5 text-rose-500 hover:text-red-400 hover:scale-115 transition"
                            title="Bỏ thích"
                          >
                            <Heart size={13} fill="currentColor" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Favorites Pagination controls */}
        {favoriteViewMode !== 'group' && favoriteTotalPages > 1 && (
          <div className="flex justify-between items-center bg-neutral-900/35 p-3 rounded-lg border border-neutral-850 text-xs font-mono">
            <span className="text-neutral-500">
              Trang {favoritePage}/{favoriteTotalPages} (Hiển thị {paginatedFavorites.length} trong {filteredFavorites.length} mục yêu thích)
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setFavoritePage(prev => Math.max(1, prev - 1))}
                disabled={favoritePage === 1}
                className="px-2.5 py-1 text-[11px] rounded border border-neutral-800 bg-[#252525] text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Trang trước
              </button>
              
              {Array.from({ length: favoriteTotalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFavoritePage(p)}
                  className={`px-2.5 py-1 text-[11px] rounded border transition cursor-pointer ${
                    favoritePage === p 
                      ? 'bg-[#E95420] border-[#E95420] text-white font-bold' 
                      : 'border-neutral-800 bg-[#252525] text-neutral-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setFavoritePage(prev => Math.min(favoriteTotalPages, prev + 1))}
                disabled={favoritePage === favoriteTotalPages}
                className="px-2.5 py-1 text-[11px] rounded border border-neutral-800 bg-[#252525] text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Section 6: Album ZOOMED DETAIL Zoom-in panel
  const renderAlbumDetail = () => {
    const album = albums.find(a => a.id === selectedAlbumId);
    if (!album) return <p className="text-xs font-mono text-neutral-400">Không tìm thấy album.</p>;

    const albumTracks = tracks.filter(t => t.album.toLowerCase() === album.name.toLowerCase());

    return (
      <div className="space-y-6 animate-fade-in text-left">
        {/* Back navigation */}
        <button
          onClick={() => setActiveTab('album')}
          className="flex items-center gap-1.5 text-xs text-neutral-450 hover:text-white pb-1 select-none cursor-pointer"
        >
          <ChevronLeft size={14} />
          <span>Quay lại các Album chính</span>
        </button>

        {/* Album Cover & Profile */}
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center bg-neutral-900/40 p-4 rounded-lg border border-neutral-800 font-sans">
          <img
            src={album.coverUrl}
            alt={album.name}
            className="w-32 h-32 object-cover rounded shadow-lg border border-neutral-700/40 referrer-policy='no-referrer'"
          />
          <div className="flex-1 space-y-1.5">
            <span className="text-[10px] tracking-wider uppercase font-bold text-[#E95420] font-mono">UBUNTU SYSTEM ALBUMS</span>
            <h2 className="text-xl font-bold text-white leading-none">{album.name}</h2>
            <p className="text-xs text-neutral-300">Ca sĩ / Nhà sáng tác: <strong className="text-white">{album.artist}</strong></p>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-xl">{album.description}</p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={() => {
                  if (albumTracks.length > 0) {
                    if (onReplaceQueue) {
                      onReplaceQueue(albumTracks, 0);
                    } else {
                      onPlayTrack(albumTracks[0], albumTracks);
                    }
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-1.5 text-xs text-white font-semibold rounded shadow transition cursor-pointer ${accentClass}`}
                disabled={albumTracks.length === 0}
              >
                <Play size={12} fill="white" />
                <span>Phát toàn bộ album</span>
              </button>
              {onAddToQueue && albumTracks.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onAddToQueue(albumTracks); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-sky-400 bg-sky-950/25 hover:bg-sky-900/35 border border-sky-850/40 rounded shadow-xs transition cursor-pointer select-none"
                >
                  <PlusCircle size={12} />
                  <span>Thêm vào hàng đợi</span>
                </button>
              )}
              {onReplaceQueue && albumTracks.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onReplaceQueue(albumTracks, 0); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-300 bg-neutral-800/80 hover:bg-neutral-750 border border-neutral-700 rounded shadow-xs transition cursor-pointer select-none"
                >
                  <Play size={12} />
                  <span>Nạp thay thế hàng đợi</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tracks lists */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase">Danh sách bài hát thuộc Album ({albumTracks.length})</h3>
          <div className="bg-[#1C1C1C] rounded border border-neutral-800 text-xs">
            {albumTracks.length === 0 ? (
              <p className="p-4 text-center text-neutral-550 italic">Không tìm thấy bài hát nào được quét gán cho Album này.</p>
            ) : (
              albumTracks.map((track, index) => (
                <div
                  key={track.id}
                  onClick={() => onTrackSelect(track, albumTracks)}
                  className={`flex items-center justify-between p-3 border-b border-neutral-850/30 hover:bg-neutral-800/45 cursor-pointer text-gray-200 transition ${
                    activeTrack?.id === track.id ? 'bg-[#E95420]/10 text-white font-semibold' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-4 text-right font-mono text-neutral-500 text-[11px]">{index + 1}</span>
                    <p className="truncate truncate-clip text-ellipsis font-sans text-xs">{track.title}</p>
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    <span className="text-[10px] font-mono text-neutral-500">{formatSecsToMins(track.duration)}</span>
                    {onAddToQueue && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToQueue(track);
                        }}
                        className="p-1.5 rounded-full hover:bg-sky-550/20 text-neutral-450 hover:text-sky-400 transition"
                        title="Thêm tập tin vào hàng đợi"
                      >
                        <PlusCircle size={11} />
                      </button>
                    )}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrack(track, albumTracks);
                      }}
                      className="p-1.5 rounded-full hover:bg-[#E95420]/20 text-neutral-300 hover:text-white transition"
                    >
                      <Play size={10} fill="currentColor" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render Section 7: Playlist ZOOMED DETAIL zoom-in drawer
  const renderPlaylistDetail = () => {
    const playlist = playlists.find(p => p.id === selectedPlaylistId);
    if (!playlist) return <p className="text-xs font-mono text-neutral-400">Không tìm thấy playlist.</p>;

    // Filter tracks belonging to the playlist
    const pTracks = tracks.filter(t => playlist.trackIds.includes(t.id));

    return (
      <div className="space-y-6 animate-fade-in text-left">
        {/* Back navigation */}
        <button
          onClick={() => setActiveTab('playlist')}
          className="flex items-center gap-1.5 text-xs text-neutral-450 hover:text-white pb-1 select-none cursor-pointer"
        >
          <ChevronLeft size={14} />
          <span>Quay lại các Playlist chính</span>
        </button>

        {/* Playlist cover and profile */}
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center bg-neutral-900/40 p-4 rounded-lg border border-neutral-800 font-sans">
          <img
            src={playlist.coverUrl}
            alt={playlist.name}
            className="w-32 h-32 object-cover rounded shadow-lg border border-neutral-700/40 referrer-policy='no-referrer'"
          />
          <div className="flex-1 space-y-1.5">
            <span className="text-[10px] tracking-wider uppercase font-bold text-[#E95420] font-mono">DANH SÁCH TỰ CHỌN</span>
            <h2 className="text-xl font-bold text-white leading-none">{playlist.name}</h2>
            <p className="text-xs text-neutral-300 leading-relaxed max-w-xl">{playlist.description || "Vui lòng nhập thêm ghi chú cho danh mục bằng Metadata."}</p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={() => {
                  if (pTracks.length > 0) {
                    if (onReplaceQueue) {
                      onReplaceQueue(pTracks, 0);
                    } else {
                      onPlayTrack(pTracks[0], pTracks);
                    }
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-1.5 text-xs text-white font-semibold rounded shadow transition cursor-pointer ${accentClass}`}
                disabled={pTracks.length === 0}
              >
                <Play size={12} fill="white" />
                <span>Phát từ đầu</span>
              </button>
              {onAddToQueue && pTracks.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onAddToQueue(pTracks); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-sky-400 bg-sky-950/25 hover:bg-sky-900/35 border border-sky-850/40 rounded shadow-xs transition cursor-pointer select-none"
                >
                  <PlusCircle size={12} />
                  <span>Thêm vào hàng đợi</span>
                </button>
              )}
              {onReplaceQueue && pTracks.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onReplaceQueue(pTracks, 0); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-300 bg-neutral-800/80 hover:bg-neutral-750 border border-neutral-700 rounded shadow-xs transition cursor-pointer select-none"
                >
                  <Play size={12} />
                  <span>Nạp thay thế hàng đợi</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tracks List inside Playlist */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono font-bold text-neutral-400 uppercase">Các bản nhạc được lưu ({pTracks.length})</h3>
          <div className="bg-[#1C1C1C] rounded border border-neutral-800 text-xs">
            {pTracks.length === 0 ? (
              <div className="p-8 text-center text-neutral-550 italic space-y-2">
                <p>Playlist này hiện tại chưa có track nhạc nào cả.</p>
                <p className="text-[10px] text-neutral-500 font-sans">Hãy nhấp chuột vào Media Library ở menu, click chuột vào file mong muốn để Thêm.</p>
              </div>
            ) : (
              pTracks.map((track, idx) => (
                <div
                  key={track.id}
                  onClick={() => onTrackSelect(track, pTracks)}
                  className={`flex items-center justify-between p-3 border-b border-neutral-850/30 hover:bg-neutral-800/45 cursor-pointer text-gray-200 transition ${
                    activeTrack?.id === track.id ? 'bg-[#E95420]/10 text-white font-semibold' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-4 font-mono text-neutral-550 text-right text-[11px]">{idx + 1}</span>
                    <img src={track.coverUrl} className="w-6 h-6 object-cover rounded shadow-sm referrer-policy='no-referrer'" alt="" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-xs text-white leading-snug">{track.title}</p>
                      <p className="text-[10px] text-neutral-400 truncate">{track.artist}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                    <span className="text-[10px] font-mono text-neutral-500">{formatSecsToMins(track.duration)}</span>
                    {onAddToQueue && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToQueue(track);
                        }}
                        className="p-1.5 rounded-full hover:bg-sky-550/20 text-neutral-450 hover:text-sky-400 transition cursor-pointer"
                        title="Thêm vào hàng đợi"
                      >
                        <PlusCircle size={12} />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveTrackFromPlaylist(track.id, playlist.id);
                      }}
                      className="p-1 text-neutral-500 hover:text-red-400 transition cursor-pointer"
                      title="Xóa khỏi Playlist này"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render Section 8: Search Results view
  const renderSearch = () => {
    const isLight = settings.themeMode === 'light';
    const matchedTracks = tracks.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.album.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.path.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const matchedAlbums = albums.filter(a =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.artist.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Helpers to support formatting durations
    const formatSecsToMins = (totalSecs: number) => {
      const mins = Math.floor(totalSecs / 60);
      const secs = Math.floor(totalSecs % 60);
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
      <div className="space-y-8 select-text">
        {/* Search header status info */}
        <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b ${isLight ? 'border-neutral-200' : 'border-neutral-800'}`}>
          <div className="space-y-1">
            <h3 className={`text-sm font-semibold uppercase tracking-wider font-mono ${isLight ? 'text-neutral-900' : 'text-neutral-105'}`}>
              KẾT QUẢ TÌM KIẾM CHO CỤM TỪ: <span className="text-[#E95420]">"{searchQuery}"</span>
            </h3>
            <p className="text-[11px] text-neutral-400 font-sans">
              Tìm thấy {matchedTracks.length} tệp phương tiện và {matchedAlbums.length} album tương thích trong cơ sở dữ liệu.
            </p>
          </div>

          {/* List vs Grid Switcher */}
          <div className={`flex items-center gap-1 p-1 rounded-lg border text-xs font-mono select-none self-start ${isLight ? 'bg-neutral-100 border-neutral-300' : 'bg-neutral-900 border-neutral-800'}`}>
            <button
              id="search-view-mode-list-btn"
              onClick={() => setSearchViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] transition duration-150 cursor-pointer ${
                searchViewMode === 'list'
                  ? 'bg-[#E95420] text-white font-semibold shadow-sm'
                  : `hover:opacity-80 ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`
              }`}
            >
              <List size={13} />
              <span>Dạng Danh Sách</span>
            </button>
            <button
              id="search-view-mode-grid-btn"
              onClick={() => setSearchViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] transition duration-150 cursor-pointer ${
                searchViewMode === 'grid'
                  ? 'bg-[#E95420] text-white font-semibold shadow-sm'
                  : `hover:opacity-80 ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`
              }`}
            >
              <Grid size={13} />
              <span>Dạng Lưới</span>
            </button>
          </div>
        </div>

        {/* Tracks List Match */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#E95420] font-mono font-bold tracking-wider uppercase">TỆP TIN KẾT QUẢ ({matchedTracks.length})</span>
          </div>

          {matchedTracks.length === 0 ? (
            <div className={`p-8 rounded-xl border border-dashed text-center font-mono text-[11px] ${
              isLight ? 'bg-neutral-50 border-neutral-205 text-neutral-500' : 'bg-neutral-950/20 border-neutral-800 text-neutral-600'
            }`}>
              Không tìm thấy tệp tin nhạc hoặc video nào trùng khớp với từ khóa của bạn.
            </div>
          ) : searchViewMode === 'list' ? (
            /* PERFECT MODERN LIST VIEW */
            <div className={`rounded-xl border shadow-sm divide-y overflow-hidden ${
              isLight ? 'bg-white border-neutral-200 divide-neutral-100' : 'bg-neutral-900/40 border-neutral-805 divide-neutral-850/40'
            }`}>
              {matchedTracks.map((track) => {
                const isActive = activeTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => onTrackSelect(track, matchedTracks)}
                    className={`flex items-center justify-between p-3 transition duration-150 cursor-pointer group hover:bg-[#E95420]/5 ${
                      isActive 
                        ? (isLight ? 'bg-neutral-100/80 border-l-4 border-[#E95420]' : 'bg-[#E95420]/10 border-l-4 border-[#E95420]') 
                        : 'border-l-4 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      {/* Thumbnail wrapper */}
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 shadow-sm bg-neutral-950/10">
                        <img src={track.coverUrl} className="w-full h-full object-cover referrer-policy='no-referrer'" alt="" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-150">
                          <Play size={14} className="text-white fill-white scale-90 group-hover:scale-100 transition duration-150" />
                        </div>
                      </div>

                      {/* Labels and Details */}
                      <div className="min-w-0 flex-1">
                        <p className={`font-semibold text-xs truncate ${isActive ? 'text-[#E95420]' : (isLight ? 'text-neutral-900' : 'text-neutral-100')}`}>
                          {track.title}
                        </p>
                        <p className="text-[10px] text-neutral-400 mt-0.5 truncate flex items-center gap-1.5">
                          <span>{track.artist}</span>
                          <span className="opacity-30">•</span>
                          <span className="truncate italic max-w-[150px]">{track.album}</span>
                        </p>
                      </div>
                    </div>

                    {/* Column values & custom button controls */}
                    <div className="flex items-center gap-4 flex-shrink-0 select-none ml-4">
                      {/* Badge format indicator */}
                      <span className={`text-[9px] font-mono tracking-wider font-extrabold uppercase px-1.5 py-0.5 rounded border ${
                        track.type === 'video'
                          ? 'bg-purple-950/25 border-purple-800/60 text-purple-400'
                          : 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400'
                      }`}>
                        {track.type}
                      </span>

                      {/* Display duration text */}
                      <span className="text-[10px] font-mono text-neutral-450 flex items-center gap-1 w-12 justify-end">
                        <Clock size={10} className="opacity-40" />
                        {formatSecsToMins(track.duration)}
                      </span>

                      {/* Hover action button strip */}
                      <div className="flex items-center gap-1.5">
                        {/* Play queue add */}
                        {onAddToQueue && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToQueue(track);
                            }}
                            className={`p-1.5 rounded-full border transition hover:scale-105 active:scale-95 cursor-pointer ${
                              isLight
                                ? 'bg-neutral-50 hover:bg-neutral-100 border-neutral-300 text-neutral-600 hover:text-black hover:border-neutral-400'
                                : 'bg-neutral-850/60 hover:bg-neutral-800 border-neutral-800/80 text-neutral-400 hover:text-white hover:border-neutral-700'
                            }`}
                            title="Thêm vào Hàng đợi đang phát"
                          >
                            <PlusCircle size={13} className="text-sky-500" />
                          </button>
                        )}

                        {/* Toggle favorited / Star click */}
                        <button
                          type="button"
                          id={`search-item-favorite-${track.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(track.id);
                          }}
                          className={`p-1.5 rounded-full border transition hover:scale-105 active:scale-90 cursor-pointer ${
                            track.isFavorite
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                              : isLight
                                ? 'bg-neutral-50 hover:bg-neutral-100 border-neutral-300 text-neutral-400 hover:text-neutral-700'
                                : 'bg-neutral-850/60 hover:bg-neutral-800 border-neutral-800/80 text-neutral-500 hover:text-neutral-300'
                          }`}
                          title={track.isFavorite ? "Xóa khỏi mục yêu thích" : "Thêm vào mục yêu thích"}
                        >
                          <Star size={13} fill={track.isFavorite ? 'currentColor' : 'none'} className="text-amber-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* BEAUTIFUL GRID VIEW */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {matchedTracks.map((track) => {
                const isActive = activeTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => onTrackSelect(track, matchedTracks)}
                    className={`p-3.5 rounded-xl border flex flex-col hover:shadow-md cursor-pointer transition relative group ${
                      isActive 
                        ? 'bg-[#E95420]/5 ring-1 ring-[#E95420]/40 border-[#E95420]/30' 
                        : `${isLight ? 'bg-white border-neutral-200' : 'bg-neutral-900/30 border-neutral-800/80'} hover:border-neutral-700`
                    }`}
                  >
                    {/* Cover art absolute layout */}
                    <div className="relative aspect-square rounded-lg overflow-hidden mb-3 shadow flex-shrink-0 bg-neutral-950/20">
                      <img src={track.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition duration-200 referrer-policy='no-referrer'" alt="" />
                      
                      {/* Play action icon background hover */}
                      <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-155">
                        <div className="w-9 h-9 rounded-full bg-[#E95420] text-white flex items-center justify-center shadow-lg active:scale-95 transition">
                          <Play size={16} fill="white" className="translate-x-0.5" />
                        </div>
                      </div>

                      {/* Badge inside grid aspect ratio */}
                      <span className="absolute top-1.5 left-1.5 text-[8px] font-mono uppercase tracking-widest bg-black/75 text-neutral-300 border border-neutral-800/30 px-1.5 py-0.5 rounded font-bold">
                        {track.type}
                      </span>

                      {/* Mini Favorite Absolute on cover image */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(track.id);
                        }}
                        className={`absolute top-1.5 right-1.5 p-1 rounded bg-black/80 hover:bg-black border border-neutral-800/40 text-neutral-300 hover:text-white transition cursor-pointer active:scale-90`}
                      >
                        <Star size={11} fill={track.isFavorite ? '#E0A925' : 'none'} className={track.isFavorite ? 'text-amber-500 animate-pulse' : 'text-neutral-400'} />
                      </button>
                    </div>

                    {/* Metadata text label inside card grid */}
                    <div className="min-w-0 flex-1 text-left">
                      <h4 className={`text-xs font-bold truncate ${isActive ? 'text-[#E95420]' : (isLight ? 'text-neutral-900' : 'text-neutral-100')}`}>
                        {track.title}
                      </h4>
                      <p className="text-[10px] text-neutral-455 truncate mt-0.5">{track.artist}</p>
                    </div>

                    {/* Quick Play Queue attachment action */}
                    <div className="flex items-center justify-between mt-3.5 pt-2 border-t border-neutral-850/25">
                      <span className="text-[9px] font-mono text-neutral-450">{formatSecsToMins(track.duration)}</span>
                      {onAddToQueue && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToQueue(track);
                          }}
                          className={`text-[9px] font-mono px-2.5 py-1 rounded flex items-center gap-1 border transition ${
                            isLight 
                              ? 'bg-neutral-100 hover:bg-neutral-200 border-neutral-300 text-neutral-600 hover:text-black' 
                              : 'bg-neutral-900/60 hover:bg-neutral-800 border-neutral-850 text-neutral-300 hover:text-white'
                          }`}
                        >
                          <Plus size={9} />
                          <span>Hàng đợi</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Albums Match results grid */}
        <div className="space-y-4">
          <span className="text-xs text-[#E95420] font-mono font-bold tracking-wider uppercase block">ALBUM KẾT QUẢ ({matchedAlbums.length})</span>
          {matchedAlbums.length === 0 ? (
            <div className={`p-4 rounded-xl border border-dashed text-center font-mono text-[11px] ${
              isLight ? 'bg-neutral-50 border-neutral-200 text-neutral-500' : 'bg-neutral-950/20 border-neutral-800/40 text-neutral-600'
            }`}>
              Không có Album nhạc nào trùng khớp.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {matchedAlbums.map(album => (
                <div
                  key={album.id}
                  onClick={() => navigateToAlbum(album.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition text-left group flex flex-col ${
                    isLight 
                      ? 'bg-white border-neutral-200 hover:border-neutral-450 hover:shadow-sm' 
                      : 'bg-neutral-900/40 border-neutral-805 hover:border-neutral-700'
                  }`}
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden mb-2.5 shadow bg-neutral-950/15">
                    <img src={album.coverUrl} className="w-full h-full object-cover group-hover:scale-102 transition duration-200 referrer-policy='no-referrer'" alt="" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-155">
                      <div className="w-8 h-8 rounded-full bg-neutral-900 text-white border border-neutral-800/80 flex items-center justify-center">
                        <Disc size={13} className="animate-spin-slow text-[#E95420]" />
                      </div>
                    </div>
                  </div>
                  <h4 className={`text-xs font-bold truncate font-sans ${isLight ? 'text-neutral-900' : 'text-white'}`}>{album.name}</h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">{album.artist}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render Section 9: Styles & System Settings view
  const renderSettings = () => {
    const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onUpdateSettings({
        ...settings,
        fontFamily: e.target.value as SystemSettings['fontFamily']
      });
    };

    const handleAccentChange = (color: SystemSettings['accentColor']) => {
      onUpdateSettings({
        ...settings,
        accentColor: color
      });
    };

    const handleThemeChange = (mode: 'dark' | 'light') => {
      onUpdateSettings({
        ...settings,
        themeMode: mode
      });
    };

    const toggleBoolSetting = (key: 'autoScan' | 'mprisEnabled' | 'showSystemNotifications') => {
      onUpdateSettings({
        ...settings,
        [key]: !settings[key]
      });
    };

    const accentButtons: Array<{ id: SystemSettings['accentColor']; name: string; hex: string }> = [
      { id: 'orange', name: 'Yaru Orange', hex: '#E95420' },
      { id: 'teal', name: 'Ubuntu Teal', hex: '#008080' },
      { id: 'grape', name: 'GNOME Plum', hex: '#5c3566' },
      { id: 'green', name: 'Forest Green', hex: '#4e9a06' },
      { id: 'blue', name: 'Slate Blue', hex: '#3465a4' },
      { id: 'slate', name: 'Ubuntu Slate', hex: '#555753' }
    ];

    return (
      <div className="space-y-6 text-left max-w-2xl mx-auto py-2">
        {/* Theming Section */}
        <div className="p-4 bg-neutral-900/40 rounded-lg border border-neutral-800/80 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-[#E95420] border-b border-neutral-800 pb-2 flex items-center gap-1.5">
            <Hammer size={12} />
            CẤU HÌNH GIAO DIỆN (THEMING & STYLE)
          </h3>

          {/* Color accents Yaru */}
          <div className="space-y-2">
            <label className="block text-xs font-mono text-neutral-400">Chọn Màu sắc Accent chủ đạo (Yaru Accent Theme):</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {accentButtons.map((btn) => {
                const isActive = activeAccentColor === btn.id;
                return (
                  <button
                    id={`setting-accent-btn-${btn.id}`}
                    key={btn.id}
                    onClick={() => handleAccentChange(btn.id)}
                    className={`flex items-center gap-2 px-3 py-2 text-xs border rounded transition text-left cursor-pointer ${
                      isActive 
                        ? 'bg-neutral-800 border-neutral-600 text-white font-semibold shadow-sm' 
                        : 'bg-neutral-900 border-transparent text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full inline-block flex-shrink-0" style={{ backgroundColor: btn.hex }} />
                    <span>{btn.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sytem Font customization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label htmlFor="setting-font-selector" className="block text-xs font-mono text-neutral-400">Font chữ hiển thị (Typography Font):</label>
              <select
                id="setting-font-selector"
                value={settings.fontFamily}
                onChange={handleFontChange}
                className="w-full px-3 py-1.5 text-xs bg-neutral-800 border border-neutral-700 rounded text-neutral-200 focus:outline-none focus:border-[#E95420]"
              >
                <option value="Inter">Chữ tròn thanh lịch (Inter Sans)</option>
                <option value="Space Grotesk">Hơi hướng cơ khí (Space Grotesk Display)</option>
                <option value="JetBrains Mono">Nhấp nháy lập trình (JetBrains Mono Editor)</option>
              </select>
            </div>

            {/* Dark & Light Theme toggle */}
            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-neutral-400">Chế độ hiển thị (Theme mode):</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="setting-theme-dark-btn"
                  onClick={() => handleThemeChange('dark')}
                  className={`px-3 py-1.5 text-xs border rounded transition cursor-pointer ${
                    settings.themeMode === 'dark'
                      ? 'bg-neutral-800 text-white border-neutral-600 font-semibold'
                      : 'bg-neutral-900 border-transparent text-neutral-405 hover:border-neutral-750'
                  }`}
                >
                  Tối (Aubergine Dark)
                </button>
                <button
                  id="setting-theme-light-btn"
                  onClick={() => handleThemeChange('light')}
                  className={`px-3 py-1.5 text-xs border rounded transition cursor-pointer ${
                    settings.themeMode === 'light'
                      ? 'bg-[#E5E5E5] text-neutral-910 border-neutral-400 font-semibold'
                      : 'bg-neutral-905 border-transparent text-neutral-405 hover:border-neutral-750'
                  }`}
                >
                  Sáng (Classic Vanilla)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Ubuntu integration options */}
        <div className="p-4 bg-neutral-900/40 rounded-lg border border-neutral-800/80 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-[#E95420] border-b border-neutral-800 pb-2 flex items-center gap-1.5">
            <Info size={12} />
            TÍCH HỢP HỆ THỐNG UBUNTU (LINUX SIMULATIONS)
          </h3>

          <div className="space-y-3.5 text-xs">
            {/* Auto rà quét folder */}
            <div className="flex items-center justify-between p-2 rounded bg-neutral-900/30">
              <div>
                <strong className="block text-neutral-200">Tự động Watch Folder (Auto-Watch)</strong>
                <span className="text-[10px] text-neutral-500 font-sans mt-0.5 block">Tự động quét thêm tệp tin mới khi copy vào thư mục của OS.</span>
              </div>
              <button
                onClick={() => toggleBoolSetting('autoScan')}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.autoScan ? 'bg-[#E95420]' : 'bg-neutral-700'
                }`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.autoScan ? 'translate-x-4' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* MPRIS Top bar integration */}
            <div className="flex items-center justify-between p-2 rounded bg-neutral-900/30">
              <div>
                <strong className="block text-neutral-200">Tích hợp MPRIS Ubuntu Control</strong>
                <span className="text-[10px] text-neutral-500 font-sans mt-0.5 block">Hiển thị Widget nghe nhạc và quản lý skip/playing qua Top bar của OS.</span>
              </div>
              <button
                onClick={() => toggleBoolSetting('mprisEnabled')}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.mprisEnabled ? 'bg-[#E95420]' : 'bg-neutral-700'
                }`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.mprisEnabled ? 'translate-x-4' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* GNOME Notifications */}
            <div className="flex items-center justify-between p-2 rounded bg-neutral-900/30">
              <div>
                <strong className="block text-neutral-200">Thông báo GNOME Desktop Notification</strong>
                <span className="text-[10px] text-neutral-500 font-sans mt-0.5 block">Bật bong bóng thông báo khi Vibe thay đổi bài hát đang phát.</span>
              </div>
              <button
                onClick={() => toggleBoolSetting('showSystemNotifications')}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.showSystemNotifications ? 'bg-[#E95420]' : 'bg-neutral-700'
                }`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.showSystemNotifications ? 'translate-x-4' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Linux Folders Scan list (Choose Folders) */}
        <div className="p-4 bg-neutral-900/40 rounded-lg border border-neutral-800/80 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-[#E95420] border-b border-neutral-800 pb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FolderClosed size={12} />
              QUẢN LÝ THƯ MỤC NGUỒN NHẠC (FOLDERS METADATA)
            </span>
            <span className="text-[9px] font-mono font-normal">SQLite DB</span>
          </h3>

          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            Hộp cài đặt hệ thống cho phép tùy biến nguồn rà quét SQL, nạp nhanh, tắt mở dải ổ đĩa hoặc gỡ bỏ hoàn toàn thư mục khỏi bộ nhớ đệm.
          </p>

          <button
            id="open-scanner-popup-btn"
            type="button"
            onClick={onScanFolders}
            className="w-full py-2.5 bg-[#E95420]/10 hover:bg-[#E95420]/15 text-[#E95420] border border-[#E95420]/30 hover:border-[#E95420]/40 text-xs font-semibold font-mono rounded transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <FolderSync size={13} />
            MỞ CỬA SỔ QUẢN LÝ & QUÉT TỆP (SCANNER POPUP)
          </button>
        </div>
      </div>
    );
  };

  // Switch rendering router tabs
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home': return renderHome();
      case 'media': return renderMedia();
      case 'album': return renderAlbum();
      case 'playlist': return renderPlaylist();
      case 'favorites': return renderFavorites();
      case 'album_detail': return renderAlbumDetail();
      case 'playlist_detail': return renderPlaylistDetail();
      case 'search': return renderSearch();
      case 'settings': return renderSettings();
      default: return renderHome();
    }
  };

  return (
    <div id="dashboard-viewport" className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto max-h-[calc(100vh-140px)] select-text">
      {renderTabContent()}
    </div>
  );
};
