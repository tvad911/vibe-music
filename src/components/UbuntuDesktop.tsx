/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { Track, Playlist, Album, SystemSettings, EQSettings } from '../types';
import { 
  Battery, Wifi, Volume2, ChevronDown, Monitor, Folder, Terminal, 
  Settings as SettingsIcon, Play, Pause, SkipForward, SkipBack, X, Minus, Square,
  Search, PlayCircle, FolderSync, Info, Bell, Trash2, Check, Send, ChevronRight, Minimize, ArrowLeft
} from 'lucide-react';

interface UbuntuDesktopProps {
  children: React.ReactNode;
  activeTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onScanFolders: () => void;
  settings: SystemSettings;
}

export const UbuntuDesktop: React.FC<UbuntuDesktopProps> = ({
  children,
  activeTrack,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onScanFolders,
  settings
}) => {
  // OS clock and date
  const [timeStr, setTimeStr] = useState('15:54');
  const [dateStr, setDateStr] = useState('Chủ Nhật, 24 tháng 5');

  // Ubuntu OS interactive widgets states
  const [isTrayMenuOpen, setIsTrayMenuOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [isFilesAppOpen, setIsFilesAppOpen] = useState(false);
  
  // OS notifications bubbles stack
  const [activeNotification, setActiveNotification] = useState<{ title: string; body: string } | null>(null);

  // Simulated Terminal Commands shell
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'Welcome to Ubuntu 24.04 LTS (GNU/Linux 6.8.0-generic x86_64)',
    'System loaded successfully path prefix "/" in sandbox container.',
    'SQLite index verified: /home/ubuntu/.config/vibe/library.db',
    'Type "scan" to parse folder paths, "ls" to list files, or "status" for hardware.'
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const terminalBottomRef = useRef<HTMLDivElement | null>(null);

  // Sync dates
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      
      // Vietnamese format clock
      const time = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
      const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: '2-digit', month: '2-digit' };
      const date = now.toLocaleDateString('vi-VN', options);
      
      setTimeStr(time);
      setDateStr(date);
    };

    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // System notification trigger when track changes
  useEffect(() => {
    if (activeTrack && settings.showSystemNotifications) {
      setActiveNotification({
        title: isPlaying ? 'Đang phát trong Vibe' : 'Tạm dừng Vibe Player',
        body: `"${activeTrack.title}" - Bởi: ${activeTrack.artist}`
      });

      // Clear after 3.5s
      const timer = setTimeout(() => {
        setActiveNotification(null);
      }, 3500);

      return () => clearTimeout(timer);
    }
  }, [activeTrack?.id, isPlaying]);

  // Terminal scroll helper
  useEffect(() => {
    if (terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalHistory, isTerminalOpen]);

  // Execute Simulated Terminal Command
  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalInput.trim().toLowerCase();
    if (!cmd) return;

    let reply = '';
    if (cmd === 'clear') {
      setTerminalHistory([]);
      setTerminalInput('');
      return;
    } else if (cmd === 'ls') {
      reply = 'Files: VibePlayer.app, library.db, config.json, test_sample_beats.mp3';
    } else if (cmd === 'scan') {
      reply = 'Scanning /home/ubuntu/Music ... Found 5 files synced into SQLite! Database updated.';
      onScanFolders();
    } else if (cmd === 'status') {
      reply = 'CPU: Intel Core i9-14900K @ 4.2GHz | RAM: 32GB DDR5 | Storage: 2TB NVMe SSD';
    } else if (cmd === 'help') {
      reply = 'Commands: help, ls, scan, status, clear, play, pause, next, prev';
    } else if (cmd === 'play') {
      onTogglePlay();
      reply = 'Action: Play music invoked.';
    } else if (cmd === 'pause') {
      onTogglePlay();
      reply = 'Action: Pause music invoked.';
    } else if (cmd === 'next') {
      onNext();
      reply = 'Action: Skip forward track invoked.';
    } else if (cmd === 'prev') {
      onPrev();
      reply = 'Action: Back track invoked.';
    } else {
      reply = `bash: "${cmd}": Command not found. Type "help" to see available options.`;
    }

    setTerminalHistory(prev => [...prev, `ubuntu@ubuntu-lts:~$ ${terminalInput}`, reply]);
    setTerminalInput('');
  };

  const formatSecsToMins = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const mins = Math.floor(secs / 60);
    const remaining = Math.floor(secs % 60);
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const accentHexMap = {
    orange: '#E95420',
    teal: '#008080',
    grape: '#5c3566',
    green: '#4e9a06',
    blue: '#3465a4',
    slate: '#555753'
  };
  const themeAccentHex = accentHexMap[settings.accentColor];

  return (
    <div 
      id="ubuntu-desktop-os-wrapper" 
      className="w-full h-screen relative bg-cover bg-center overflow-hidden flex flex-col font-sans select-none"
      style={{
        backgroundImage: 'linear-gradient(to bottom right, #77216F, #2C001E, #1F0013)',
        fontFamily: settings.fontFamily === 'Inter' ? '"Inter", sans-serif' : settings.fontFamily === 'Space Grotesk' ? '"Space Grotesk", sans-serif' : '"JetBrains Mono", monospace'
      }}
    >
      
      {/* 1. GNOME TOP SYSTEM CONTROL BAR */}
      <div id="gnome-top-bar" className="w-full h-7 bg-neutral-950/85 backdrop-blur-xs text-xs text-neutral-200 flex items-center justify-between px-4 z-40 select-none border-b border-black/20">
        
        {/* Left Side: App menu activities layout */}
        <div className="flex items-center gap-4">
          <button className="hover:text-white hover:bg-neutral-800/40 px-2 h-7 font-semibold font-mono tracking-tight select-none">
            Activities
          </button>
          
          <button 
            onClick={() => setActiveTab('home')}
            className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-white tracking-wide"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#E95420] inline-block animate-pulse" />
            <span>Vibe Player</span>
          </button>
        </div>

        {/* Center: System Clock date indicators */}
        <div className="text-[11px] font-medium font-mono text-neutral-300">
          {dateStr} &nbsp; {timeStr}
        </div>

        {/* Right Side: Quick settings tray network battery indicators */}
        <div className="flex items-center gap-1.5">
          <button 
            id="os-tray-trigger"
            onClick={() => setIsTrayMenuOpen(!isTrayMenuOpen)}
            className={`flex items-center gap-1.5 hover:bg-neutral-800 h-7 px-2.5 rounded-sm transition ${
              isTrayMenuOpen ? 'bg-neutral-800' : ''
            }`}
          >
            <Wifi size={13} className="text-neutral-300" />
            <Volume2 size={13} className="text-neutral-300" />
            <Battery size={13} className="text-neutral-300" />
            <ChevronDown size={11} className="text-neutral-400" />
          </button>
        </div>
      </div>

      {/* 2. GNOME SYSTEM TRAY DROPDOWN (MPRIS WIDGET SIMULATION) */}
      {isTrayMenuOpen && (
        <div id="os-tray-dropdown-menu" className="absolute right-3 top-8.5 w-72 bg-[#2B2B2B] border border-neutral-700 rounded-md shadow-2xl z-50 text-gray-100 p-4 animate-fade-in divide-y divide-neutral-800 space-y-3 font-sans">
          
          {/* Quick toggle settings bar */}
          <div className="grid grid-cols-3 gap-2 pb-2">
            <button className="flex flex-col items-center justify-center p-2 bg-neutral-850 hover:bg-neutral-800 rounded font-bold text-[10px] space-y-1 text-center">
              <Wifi size={13} className="text-blue-400" />
              <span>Sóng Wifi</span>
            </button>
            <button className="flex flex-col items-center justify-center p-2 bg-neutral-850 hover:bg-neutral-800 rounded font-bold text-[10px] space-y-1 text-center font-mono">
              <Volume2 size={13} className="text-[#E95420]" />
              <span>EQ Live</span>
            </button>
            <button className="flex flex-col items-center justify-center p-2 bg-neutral-850 hover:bg-neutral-800 rounded font-bold text-[10px] space-y-1 text-center">
              <span className="text-neutral-300 uppercase font-bold text-[8px] font-mono">24.04</span>
              <span>Yaru OS</span>
            </button>
          </div>

          {/* MPRIS ACTIVE MEDIA INTERFACING SPECIFICATION SYSTEM INTEGRATION WIDGET */}
          {activeTrack && settings.mprisEnabled ? (
            <div id="mpris-widget-panel" className="pt-3.5 space-y-3 text-left">
              <div className="flex items-center justify-between text-[9px] font-mono tracking-widest text-neutral-450">
                <span>MPRIS MEDIA CONTROL</span>
                <span className="text-[#E95420] font-bold">● CO-ACTIVE</span>
              </div>
              
              <div className="flex gap-3">
                <img
                  src={activeTrack.coverUrl}
                  alt=""
                  className="w-12 h-12 rounded shadow object-cover flex-shrink-0 border border-neutral-800 referrer-policy='no-referrer'"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-white truncate leading-tight">{activeTrack.title}</h4>
                  <p className="text-[10px] text-neutral-400 truncate mt-0.5">{activeTrack.artist}</p>
                  <p className="text-[9px] font-mono text-neutral-550 mt-1 uppercase">{activeTrack.album}</p>
                </div>
              </div>

              {/* Progress Slider */}
              <div className="space-y-1">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={(e) => onSeek(parseFloat(e.target.value))}
                  className="w-full h-1 bg-neutral-800 accent-[#E95420] rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] font-mono text-neutral-500">
                  <span>{formatSecsToMins(currentTime)}</span>
                  <span>{formatSecsToMins(duration)}</span>
                </div>
              </div>

              {/* Player buttons */}
              <div className="flex items-center justify-center gap-3.5 pt-1">
                <button onClick={onPrev} className="text-neutral-300 hover:text-white"><SkipBack size={13} /></button>
                <button onClick={onTogglePlay} className="p-2 bg-[#E95420] hover:bg-[#E95420]/90 text-white rounded-full">
                  {isPlaying ? <Pause size={12} fill="white" /> : <Play size={12} fill="white" className="ml-0.2" />}
                </button>
                <button onClick={onNext} className="text-neutral-300 hover:text-white"><SkipForward size={13} /></button>
              </div>
            </div>
          ) : (
            <p className="pt-3.5 text-xs text-neutral-500 italic text-center font-sans">MPRIS đã bị tắt hoặc chưa nạp phát nhạc.</p>
          )}

          {/* Quick System controls footer bar */}
          <div className="pt-2 flex justify-between items-center text-[10px] text-neutral-400 font-mono">
            <span>Battery: 98% charge</span>
            <button 
              onClick={() => {
                setActiveTab('settings');
                setIsTrayMenuOpen(false);
              }}
              className="text-[#E95420] hover:underline"
            >
              Cấu hình...
            </button>
          </div>
        </div>
      )}

      {/* 3. DESKTOP NOTIFICATION FLOATING BUBBLE */}
      {activeNotification && (
        <div id="gnome-notifier-bubble" className="absolute top-10 left-1/2 transform -translate-x-1/2 w-80 bg-[#2C2C2C]/95 backdrop-blur-md border border-neutral-700/80 rounded shadow-2xl z-50 text-gray-100 p-3.5 flex items-start gap-3.5 animate-slide-down font-sans pointer-events-none">
          <div className="p-2 bg-[#E95420] text-white rounded-full flex-shrink-0 animate-pulse">
            <Bell size={15} />
          </div>
          <div className="min-w-0 flex-1">
            <h5 className="text-[11px] font-bold font-mono tracking-wider text-[#E95420] uppercase">Mô phỏng GNOME OS</h5>
            <h4 className="text-xs font-bold text-white truncate mt-0.5">{activeNotification.title}</h4>
            <p className="text-[10px] text-neutral-400 truncate leading-relaxed mt-0.5">{activeNotification.body}</p>
          </div>
        </div>
      )}

      {/* 4. MAIN UBUNTU SIDE APP-LAUNCHER DOCK (DASH) */}
      <div id="ubuntu-side-dock" className="absolute left-1.5 top-1/2 transform -translate-y-1/2 w-16 bg-[#101010]/92 border border-white/5 rounded-2xl flex flex-col items-center py-4.5 gap-4 shadow-2xl z-30 select-none">
        
        {/* Ubuntu Application list */}
        {/* Vibe Player launcher icon */}
        <button
          onClick={() => {
            setIsTerminalOpen(false);
            setIsFilesAppOpen(false);
            setActiveTab('home');
          }}
          className="relative group transition-transform hover:scale-110 active:scale-95"
          title="Mở Vibe Media Player"
        >
          <div className="p-3 bg-[#E95420] rounded-xl text-white shadow-md cursor-pointer">
            <PlayCircle size={18} fill="white" />
          </div>
          {/* Active app dot */}
          <span className="absolute -left-1.5 top-1/2 transform -translate-y-1/2 w-1 h-2 rounded bg-[#E95420]" />
          
          {/* Launcher Tooltip */}
          <span className="absolute left-18 top-1/2 transform -translate-y-1/2 bg-[#1A1A1A]/95 text-xs text-neutral-200 py-1.5 px-3 rounded shadow max-w-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none border border-neutral-800">
            Ứng dụng Vibe Player
          </span>
        </button>

        {/* Files App launcher */}
        <button
          onClick={() => {
            setIsFilesAppOpen(true);
            setIsTerminalOpen(false);
          }}
          className={`relative group p-3 rounded-xl transition duration-200 cursor-pointer ${
            isFilesAppOpen ? 'bg-neutral-800 text-white' : 'text-neutral-450 hover:bg-neutral-900 hover:text-white'
          }`}
          title="Trình duyệt Files (/home/ubuntu)"
        >
          <Folder size={18} />
          {isFilesAppOpen && (
            <span className="absolute -left-1.5 top-1/2 transform -translate-y-1/2 w-1 h-2 rounded bg-neutral-400" />
          )}

          <span className="absolute left-18 top-1/2 transform -translate-y-1/2 bg-[#1A1A1A]/95 text-xs text-neutral-200 py-1.5 px-3 rounded shadow max-w-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none border border-neutral-800">
            Simulated Files Explorer
          </span>
        </button>

        {/* Terminal app launcher */}
        <button
          onClick={() => {
            setIsTerminalOpen(true);
            setIsFilesAppOpen(false);
          }}
          className={`relative group p-3 rounded-xl transition duration-200 cursor-pointer ${
            isTerminalOpen ? 'bg-neutral-850 text-white border border-neutral-700/30' : 'text-neutral-450 hover:bg-neutral-900 hover:text-white'
          }`}
          title="Cửa sổ Terminal (Bash)"
        >
          <Terminal size={18} />
          {isTerminalOpen && (
            <span className="absolute -left-1.5 top-1/2 transform -translate-y-1/2 w-1 h-2 rounded bg-neutral-400" />
          )}

          <span className="absolute left-18 top-1/2 transform -translate-y-1/2 bg-[#1A1A1A]/95 text-xs text-neutral-200 py-1.5 px-3 rounded shadow max-w-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none border border-neutral-800">
            Mở Ubuntu Terminal (SQLite Debug)
          </span>
        </button>

        {/* Settings launcher */}
        <button
          onClick={() => {
            setActiveTab('settings');
            setIsTerminalOpen(false);
            setIsFilesAppOpen(false);
          }}
          className={`relative group p-3 rounded-xl transition duration-200 cursor-pointer ${
            activeTab === 'settings' ? 'bg-neutral-800 text-white' : 'text-neutral-450 hover:bg-neutral-900 hover:text-white'
          }`}
          title="Cấu hình OS / Music Player"
        >
          <SettingsIcon size={18} />
          <span className="absolute left-18 top-1/2 transform -translate-y-1/2 bg-[#1A1A1A]/95 text-xs text-neutral-200 py-1.5 px-3 rounded shadow max-w-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none border border-neutral-800">
            Cài đặt Hệ thống & Style
          </span>
        </button>

        {/* Separator */}
        <div className="w-10 h-0.5 bg-neutral-800" />

        {/* Trash Icon */}
        <button className="p-3 text-neutral-600 hover:text-neutral-400 rounded-xl hover:bg-neutral-900 transition cursor-help" title="Nhấp vào để xả rác">
          <Trash2 size={16} />
        </button>
      </div>

      {/* 5. VIBE MUSIC PLAYER NATIVE APPLICATION WINDOW */}
      <div 
        id="vibe-gtk-application-window" 
        className={`flex-1 flex flex-col ml-20 mr-4.5 mt-4.5 mb-24 rounded-2xl shadow-3xl border overflow-hidden relative z-20 scroll-smooth font-sans transition-all duration-300 ${
          settings.themeMode === 'light' ? 'bg-[#FFFFFF] border-neutral-300' : 'bg-[#0D0D10] border-white/5'
        }`}
        style={{
          boxShadow: '0 25px 60px -15px rgba(0,0,0,0.85)'
        }}
      >
        {children}
      </div>

      {/* 6. POPUP BASH TERMINAL WINDOW (SQLITE DEBUG HELPER) */}
      {isTerminalOpen && (
        <div id="sqlite-terminal-overlay" className="absolute top-20 left-28 w-[500px] h-80 rounded-lg shadow-2xl bg-[#300A24] border border-[#5C3566]/60 flex flex-col text-green-400 z-50 text-xs font-mono animate-fade-in resize overflow-hidden">
          {/* Terminal Title header Yaru style */}
          <div className="flex items-center justify-between px-3 py-2 bg-[#2D0D26] border-b border-[#3c1532] select-none text-neutral-300">
            <div className="flex items-center gap-1.5">
              <Terminal size={12} className="text-neutral-400" />
              <span className="font-bold text-[10px] tracking-wide">ubuntu@ubuntu-lts: ~ (SQLite Console)</span>
            </div>
            
            <button onClick={() => setIsTerminalOpen(false)} className="hover:bg-red-800 transition rounded-full p-0.5 text-neutral-300 hover:text-white">
              <X size={11} />
            </button>
          </div>

          {/* Console commands outputs */}
          <div className="flex-1 p-3.5 space-y-1.5 overflow-y-auto max-h-[220px]">
            {terminalHistory.map((line, idx) => (
              <p key={idx} className="whitespace-pre-wrap leading-relaxed">{line}</p>
            ))}
            <div ref={terminalBottomRef} />
          </div>

          {/* Console input form */}
          <form onSubmit={handleTerminalSubmit} className="flex gap-2 items-center p-2 bg-[#2D0D26] border-t border-[#3c1532]">
            <span className="text-neutral-400 select-none">ubuntu@ubuntu-lts:~$</span>
            <input
              id="terminal-console-input"
              type="text"
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              className="flex-1 bg-transparent focus:outline-none text-green-300 antialiased font-mono text-xs border-none"
              autoFocus
              placeholder="Nhập 'help' / 'scan'..."
            />
          </form>
        </div>
      )}

      {/* 7. POPUP FILES APP WINDOW */}
      {isFilesAppOpen && (
        <div id="os-files-popup" className="absolute top-16 left-36 w-[450px] bg-[#1E1E1E] border border-neutral-700 rounded-lg shadow-2xl text-neutral-200 z-50 text-xs flex flex-col overflow-hidden transform scale-100 animate-fade-in resize">
          {/* Header */}
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#2A2A2A] border-b border-neutral-800 select-none">
            <div className="flex items-center gap-2">
              <Folder size={13} className="text-[#E95420]" />
              <span className="font-bold font-mono text-[10px] uppercase text-neutral-300">TẬP TIN MÔ PHỎNG (NAUTILUS)</span>
            </div>
            <button onClick={() => setIsFilesAppOpen(false)} className="text-neutral-400 hover:text-white">&times;</button>
          </div>

          <div className="flex flex-1 min-h-[200px]">
            {/* Left explorer sidebar */}
            <div className="w-1/3 bg-[#242424] p-3 border-r border-neutral-800 space-y-2">
              <div className="font-bold text-[10px] text-neutral-500 font-mono tracking-wider">HƯ ĐƯỜNG DẪN</div>
              <div className="space-y-1">
                <button className="w-full text-left p-1.5 rounded hover:bg-neutral-800 flex items-center gap-1.5 text-[11px] text-[#E95420]">
                  <Monitor size={11} /> Home / ubuntu
                </button>
                <button onClick={() => { setActiveTab('media'); setIsFilesAppOpen(false); }} className="w-full text-left p-1.5 rounded hover:bg-neutral-800 flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Folder size={11} /> 📁 Music
                </button>
                <button onClick={() => { setActiveTab('media'); setIsFilesAppOpen(false); }} className="w-full text-left p-1.5 rounded hover:bg-neutral-800 flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Folder size={11} /> 📁 Videos
                </button>
              </div>
            </div>

            {/* Right explorer contents panel */}
            <div className="flex-1 p-3.5 space-y-3">
              <div className="text-[10px] text-neutral-450 border-b border-neutral-800 pb-1 flex justify-between font-mono">
                <span>/home/ubuntu/Music</span>
                <span>5 files</span>
              </div>
              
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                <div className="flex justify-between p-1.5 hover:bg-neutral-800 rounded font-mono text-[11px]">
                  <span>🎵 Lofi_Coding_Session.mp3</span>
                  <span className="text-neutral-500">7.1 MB</span>
                </div>
                <div className="flex justify-between p-1.5 hover:bg-neutral-800 rounded font-mono text-[11px]">
                  <span>🎵 Retrowave_Echoes.mp3</span>
                  <span className="text-neutral-500">11.5 MB</span>
                </div>
                <div className="flex justify-between p-1.5 hover:bg-neutral-800 rounded font-mono text-[11px]">
                  <span>🎵 Acoustic_Morning.mp3</span>
                  <span className="text-neutral-500">8.8 MB</span>
                </div>
                <div className="flex justify-between p-1.5 hover:bg-neutral-800 rounded font-mono text-[11px]">
                  <span>🎬 Big_Buck_Bunny.mp4</span>
                  <span className="text-neutral-500">120 MB</span>
                </div>
              </div>

              <div className="pt-2 bg-neutral-900/60 p-2 border border-neutral-800 rounded flex items-center justify-between">
                <span>Nạp quét tập tin SQLite SQLite?</span>
                <button 
                  onClick={() => {
                    onScanFolders();
                    setIsFilesAppOpen(false);
                    setActiveTab('media');
                  }}
                  className="px-2.5 py-1 bg-[#E95420] text-white rounded text-[10px] font-bold"
                >
                  SQLite Scan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
