/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  url: string;
  coverUrl: string;
  type: 'audio' | 'video';
  path: string; // Simulated Linux file path
  genre: string;
  year: string;
  fileSize: string;
  lyrics?: string;
  subtitles?: string; // Simulated WebVTT/SRT subtitles
  bitrate?: string; // e.g. "320 kbps"
  sampleRate?: string; // e.g. "44.1 kHz"
  isFavorite?: boolean;
  dateAdded: string; // Date string for sorting
  playCount: number;
}

export interface Album {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  artist: string;
  year: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
}

export interface EQSettings {
  band60: number;  // -12 to +12 dB
  band230: number; // -12 to +12 dB
  band910: number; // -12 to +12 dB
  band4k: number;  // -12 to +12 dB
  band14k: number; // -12 to +12 dB
  preset: string;  // 'flat' | 'bass' | 'vocal' | 'rock' | 'pop' | 'classical'
}

export interface SystemSettings {
  fontFamily: 'Inter' | 'Space Grotesk' | 'JetBrains Mono';
  accentColor: 'orange' | 'teal' | 'grape' | 'green' | 'blue' | 'slate';
  themeMode: 'dark' | 'light';
  autoScan: boolean;
  mprisEnabled: boolean;
  showSystemNotifications: boolean;
  miniPlayerMode: boolean;
}
