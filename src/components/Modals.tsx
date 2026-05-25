/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { EQSettings, Album, Playlist } from '../types';
import { X, SlidersHorizontal, Music, FolderOpen, Image as ImageIcon, Trash2, Plus, FolderSync, FolderClosed } from 'lucide-react';

interface EQModalProps {
  isOpen: boolean;
  onClose: () => void;
  eqSettings: EQSettings;
  onUpdateEQ: (settings: EQSettings) => void;
  accentClass: string;
}

export const EQModal: React.FC<EQModalProps> = ({
  isOpen,
  onClose,
  eqSettings,
  onUpdateEQ,
  accentClass
}) => {
  if (!isOpen) return null;

  const presets = [
    { name: 'Flat', values: { band60: 0, band230: 0, band910: 0, band4k: 0, band14k: 0 } },
    { name: 'Bass Boost', values: { band60: 8, band230: 5, band910: 1, band4k: 0, band14k: -2 } },
    { name: 'Vocal Boost', values: { band60: -3, band230: -1, band910: 4, band4k: 6, band14k: 2 } },
    { name: 'Rock', values: { band60: 4, band230: 2, band910: -2, band4k: 2, band14k: 5 } },
    { name: 'Pop', values: { band60: -2, band230: -1, band910: 3, band4k: 4, band14k: 2 } },
    { name: 'Classical', values: { band60: 3, band230: 2, band910: 1, band4k: -1, band14k: -3 } }
  ];

  const handleSliderChange = (band: keyof Omit<EQSettings, 'preset'>, value: number) => {
    onUpdateEQ({
      ...eqSettings,
      [band]: value,
      preset: 'custom'
    });
  };

  const handlePresetSelect = (presetName: string, values: Omit<EQSettings, 'preset'>) => {
    onUpdateEQ({
      ...values,
      preset: presetName
    });
  };

  return (
    <div id="eq-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div id="eq-modal-container" className="w-full max-w-md rounded-lg shadow-2xl bg-[#2D2D2D] text-gray-100 border border-neutral-700 overflow-hidden transform scale-100 transition-all">
        {/* Header bar Ubuntu Yaru design */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#242424] border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-[#E95420]" />
            <h3 className="font-semibold text-sm tracking-tight text-neutral-200">Giao diện điều chỉnh âm tần EQ</h3>
          </div>
          <button id="close-eq-btn" onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Presets Grid */}
          <div className="space-y-2">
            <span className="text-xs text-neutral-400 font-mono">Bản thiết lập sẵn (Presets)</span>
            <div className="grid grid-cols-3 gap-2">
              {presets.map((p) => {
                const isActive = eqSettings.preset.toLowerCase() === p.name.toLowerCase();
                return (
                  <button
                    id={`preset-${p.name.replace(/\s+/g, '-').toLowerCase()}`}
                    key={p.name}
                    onClick={() => handlePresetSelect(p.name, p.values)}
                    className={`px-3 py-1.5 text-xs rounded-sm border transition text-center ${
                      isActive
                        ? 'bg-[#E95420] text-white border-[#E95420] font-medium'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Equalizer Bands Sliders */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs text-neutral-400 font-mono">
              <span>Tần số dải dải</span>
              <span>Mức cân bằng (dB)</span>
            </div>
            
            <div className="flex justify-between items-center px-4 h-48 bg-[#1E1E1E] rounded-md py-4 border border-neutral-800">
              {/* Band 60Hz */}
              <div className="flex flex-col items-center h-full justify-between w-14">
                <span className="text-[10px] font-mono text-neutral-400">+12dB</span>
                <input
                  id="eq-slider-60"
                  type="range"
                  min="-12"
                  max="12"
                  value={eqSettings.band60}
                  step="1"
                  onChange={(e) => handleSliderChange('band60', parseInt(e.target.value))}
                  className="accent-[#E95420] h-24 w-1 flex-1 cursor-col-resize orientation-vertical writing-mode-vertical"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
                <span className="text-[10px] font-mono text-neutral-400">-12dB</span>
                <span className="text-[10px] mt-1 font-semibold font-mono text-neutral-300">60 Hz</span>
                <span className="text-[9px] text-[#E95420] font-mono">{eqSettings.band60 > 0 ? `+${eqSettings.band60}` : eqSettings.band60}dB</span>
              </div>

              {/* Band 230Hz */}
              <div className="flex flex-col items-center h-full justify-between w-14">
                <span className="text-[10px] font-mono text-neutral-400">+12dB</span>
                <input
                  id="eq-slider-230"
                  type="range"
                  min="-12"
                  max="12"
                  value={eqSettings.band230}
                  step="1"
                  onChange={(e) => handleSliderChange('band230', parseInt(e.target.value))}
                  className="accent-[#E95420] h-24 w-1 flex-1 cursor-col-resize cursor-pointer"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
                <span className="text-[10px] font-mono text-neutral-400">-12dB</span>
                <span className="text-[10px] mt-1 font-semibold font-mono text-neutral-300">230 Hz</span>
                <span className="text-[9px] text-[#E95420] font-mono">{eqSettings.band230 > 0 ? `+${eqSettings.band230}` : eqSettings.band230}dB</span>
              </div>

              {/* Band 910Hz */}
              <div className="flex flex-col items-center h-full justify-between w-14">
                <span className="text-[10px] font-mono text-neutral-400">+12dB</span>
                <input
                  id="eq-slider-910"
                  type="range"
                  min="-12"
                  max="12"
                  value={eqSettings.band910}
                  step="1"
                  onChange={(e) => handleSliderChange('band910', parseInt(e.target.value))}
                  className="accent-[#E95420] h-24 w-1 flex-1 cursor-pointer"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
                <span className="text-[10px] font-mono text-neutral-400">-12dB</span>
                <span className="text-[10px] mt-1 font-semibold font-mono text-neutral-300">910 Hz</span>
                <span className="text-[9px] text-[#E95420] font-mono">{eqSettings.band910 > 0 ? `+${eqSettings.band910}` : eqSettings.band910}dB</span>
              </div>

              {/* Band 4kHz */}
              <div className="flex flex-col items-center h-full justify-between w-14">
                <span className="text-[10px] font-mono text-neutral-400">+12dB</span>
                <input
                  id="eq-slider-4k"
                  type="range"
                  min="-12"
                  max="12"
                  value={eqSettings.band4k}
                  step="1"
                  onChange={(e) => handleSliderChange('band4k', parseInt(e.target.value))}
                  className="accent-[#E95420] h-24 w-1 flex-1 cursor-pointer"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
                <span className="text-[10px] font-mono text-neutral-400">-12dB</span>
                <span className="text-[10px] mt-1 font-semibold font-mono text-neutral-300">4 kHz</span>
                <span className="text-[9px] text-[#E95420] font-mono">{eqSettings.band4k > 0 ? `+${eqSettings.band4k}` : eqSettings.band4k}dB</span>
              </div>

              {/* Band 14kHz */}
              <div className="flex flex-col items-center h-full justify-between w-14">
                <span className="text-[10px] font-mono text-neutral-400">+12dB</span>
                <input
                  id="eq-slider-14k"
                  type="range"
                  min="-12"
                  max="12"
                  value={eqSettings.band14k}
                  step="1"
                  onChange={(e) => handleSliderChange('band14k', parseInt(e.target.value))}
                  className="accent-[#E95420] h-24 w-1 flex-1 cursor-pointer"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
                <span className="text-[10px] font-mono text-neutral-400">-12dB</span>
                <span className="text-[10px] mt-1 font-semibold font-mono text-neutral-300">14 kHz</span>
                <span className="text-[9px] text-[#E95420] font-mono">{eqSettings.band14k > 0 ? `+${eqSettings.band14k}` : eqSettings.band14k}dB</span>
              </div>
            </div>
            {eqSettings.preset === 'custom' && (
              <p className="text-[11px] text-right text-neutral-400 italic">Đã bật tùy chỉnh Equalizer thủ công</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 bg-[#242424] border-t border-neutral-800">
          <button
            id="reset-eq-btn"
            onClick={() => handlePresetSelect('Flat', { band60: 0, band230: 0, band910: 0, band4k: 0, band14k: 0 })}
            className="px-3 py-1.5 text-xs text-neutral-300 hover:text-white rounded hover:bg-neutral-800 transition"
          >
            Đưa về phẳng (Reset)
          </button>
          <button
            id="save-eq-btn"
            onClick={onClose}
            className={`px-4 py-1.5 text-xs text-white rounded font-medium shadow-sm transition ${accentClass}`}
          >
            Áp dụng
          </button>
        </div>
      </div>
    </div>
  );
};

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'album' | 'playlist';
  onSubmit: (data: { name: string; description: string; coverUrl: string; artist?: string }) => void;
  accentClass: string;
}

export const CreateModal: React.FC<CreateModalProps> = ({
  isOpen,
  onClose,
  type,
  onSubmit,
  accentClass
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [artist, setArtist] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng điền tên hiển thị.');
      return;
    }
    setError('');
    
    // Choose cover asset
    const fallbackCovers = [
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80',
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
    ];
    const finalCover = coverUrl.trim() || fallbackCovers[Math.floor(Math.random() * fallbackCovers.length)];

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      coverUrl: finalCover,
      ...(type === 'album' ? { artist: artist.trim() || 'Ubuntu Indie Artist' } : {})
    });
    
    // reset form
    setName('');
    setDescription('');
    setArtist('');
    setCoverUrl('');
    onClose();
  };

  const isAlbum = type === 'album';

  return (
    <div id="create-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div id="create-modal-container" className="w-full max-w-md rounded-lg shadow-2xl bg-[#2D2D2D] text-gray-100 border border-neutral-700 overflow-hidden transform scale-100 transition-all">
        {/* Header Yaru GTK style */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#242424] border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Music size={18} className="text-[#E95420]" />
            <h3 className="font-semibold text-sm tracking-tight text-neutral-200">
              {isAlbum ? 'Thêm Album nhạc mới' : 'Thêm Playlist mới'}
            </h3>
          </div>
          <button id="close-create-btn" onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            {error && (
              <div className="p-2 text-xs bg-red-900/30 text-red-300 border border-red-800 rounded">
                {error}
              </div>
            )}

            {/* Title / Name */}
            <div className="space-y-1">
              <label htmlFor="create-name-input" className="block text-xs font-mono text-neutral-400">Tên {isAlbum ? 'Album' : 'Playlist'} *</label>
              <input
                id="create-name-input"
                type="text"
                placeholder={isAlbum ? 'Vd: Midnight Jazz' : 'Vd: Code Đêm Không Mệt Mỏi'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-neutral-800 border border-neutral-700 rounded-sm focus:outline-none focus:border-[#E95420] text-gray-100"
                required
              />
            </div>

            {/* Artist (Only for album) */}
            {isAlbum && (
              <div className="space-y-1">
                <label htmlFor="create-artist-input" className="block text-xs font-mono text-neutral-400">Nghệ sĩ / Ca sĩ</label>
                <input
                  id="create-artist-input"
                  type="text"
                  placeholder="Vd: Nguyễn Du, Cyber Synth"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-neutral-800 border border-neutral-700 rounded-sm focus:outline-none focus:border-[#E95420] text-gray-100"
                />
              </div>
            )}

            {/* Description */}
            <div className="space-y-1">
              <label htmlFor="create-desc-input" className="block text-xs font-mono text-neutral-400">Mô tả chi tiết</label>
              <textarea
                id="create-desc-input"
                placeholder={isAlbum ? 'Mô tả album tuyển tập các ca khúc dạt dào cảm xúc...' : 'Gộp danh sách để nghe tập trung lúc làm việc...'}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 text-sm bg-neutral-800 border border-neutral-700 rounded-sm focus:outline-none focus:border-[#E95420] text-gray-100 resize-none"
              />
            </div>

            {/* Image URL Cover art / Local Upload Option */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-mono text-neutral-400">Ảnh mô tả (Cover Art)</label>
                <span className="text-[10px] text-neutral-500 font-sans">Chọn tệp từ máy hoặc dán URL</span>
              </div>
              
              <div className="grid grid-cols-4 gap-3 bg-neutral-900/35 p-2 rounded border border-neutral-800">
                <div className="col-span-1 rounded bg-neutral-950 border border-neutral-800 flex items-center justify-center overflow-hidden aspect-square relative group">
                  {coverUrl ? (
                    <img src={coverUrl} alt="Cover Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <ImageIcon size={20} className="text-neutral-600" />
                  )}
                  {coverUrl && (
                    <button
                      type="button"
                      onClick={() => setCoverUrl('')}
                      className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] text-red-400 font-bold"
                    >
                      Xóa ảnh
                    </button>
                  )}
                </div>
                
                <div className="col-span-3 flex flex-col justify-between space-y-1.5">
                  <div className="relative">
                    <input
                      id="create-cover-input"
                      type="text"
                      placeholder="Nhập URL ảnh hoặc dùng nút bên dưới"
                      value={coverUrl.startsWith('data:') ? 'Ảnh từ thiết bị (Local File Base64)' : coverUrl}
                      disabled={coverUrl.startsWith('data:')}
                      onChange={(e) => setCoverUrl(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-neutral-800 border border-neutral-700 rounded focus:outline-none focus:border-[#E95420] text-gray-100 disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <ImageIcon size={12} className="text-neutral-500" />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 hover:border-neutral-600 rounded text-xs text-neutral-200 cursor-pointer transition font-mono">
                      <FolderOpen size={12} className="text-[#E95420]" />
                      <span>Chọn file từ máy...</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              if (typeof reader.result === 'string') {
                                setCoverUrl(reader.result);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 px-4 py-3 bg-[#242424] border-t border-neutral-800">
            <button
              id="cancel-create-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs text-neutral-300 hover:text-white rounded hover:bg-neutral-800 transition"
            >
              Hủy bỏ (Cancel)
            </button>
            <button
              id="submit-create-btn"
              type="submit"
              className={`px-5 py-1.5 text-xs text-white rounded font-medium shadow-sm transition ${accentClass}`}
            >
              Tạo mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface FolderScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  foldersList: Array<{ path: string; fileCount: number; enabled: boolean }>;
  onToggleFolder: (path: string) => void;
  onAddFolder: (path: string) => void;
  onRemoveFolder: (path: string) => void;
  onScan: () => void;
  accentClass: string;
}

export const FolderScanModal: React.FC<FolderScanModalProps> = ({
  isOpen,
  onClose,
  foldersList,
  onToggleFolder,
  onAddFolder,
  onRemoveFolder,
  onScan,
  accentClass
}) => {
  const [newFolderName, setNewFolderName] = useState('');

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFolderName.trim()) {
      onAddFolder(newFolderName.trim());
      setNewFolderName('');
    }
  };

  return (
    <div id="folders-scan-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in text-neutral-100">
      <div id="folders-scan-container" className="w-full max-w-lg rounded-lg shadow-2xl bg-[#2D2D2D] border border-neutral-700 overflow-hidden transform scale-100 transition-all flex flex-col max-h-[85vh]">
        
        {/* Header bar Ubuntu Yaru style */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#242424] border-b border-neutral-800 shrink-0">
          <div className="flex items-center gap-2">
            <FolderSync size={18} className="text-[#E95420]" />
            <h3 className="font-semibold text-sm tracking-tight text-neutral-200 font-sans">
              Quản lý Thư mục Nguồn & Hệ thống Tệp tin OS
            </h3>
          </div>
          <button id="close-scan-modal-btn" onClick={onClose} className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1 font-sans">
          <p className="text-xs text-neutral-400 leading-relaxed font-mono bg-neutral-900/30 p-2.5 rounded border border-neutral-800/40">
            Hệ thống đang đồng bộ dữ liệu với cơ sở dữ liệu SQLite giả lập trên môi trường Ubuntu. Quý khách vui lòng quản lý hoặc thêm các thư mục mới bên dưới.
          </p>

          {/* Core folder lists list */}
          <div className="space-y-2">
            <span className="text-xs text-neutral-400 font-mono flex items-center gap-1.5 font-semibold">
              <FolderClosed size={12} className="text-[#E95420]" /> DANH MỤC THƯ MỤC QUÉT HIỆN TẠI ({foldersList.length}):
            </span>
            {foldersList.length === 0 ? (
              <div className="p-8 text-center text-xs text-neutral-500 bg-neutral-950/30 rounded border border-neutral-800 border-dashed">
                Hệ thống chưa thiết lập thư mục quét nào. Xin mời thêm mới ở hộp bên dưới.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {foldersList.map((f) => (
                  <div key={f.path} className="flex justify-between items-center bg-neutral-800/30 p-2 rounded border border-neutral-800 hover:border-neutral-750 transition">
                    <div className="min-w-0 flex-1 mr-3">
                      <p className="font-mono text-xs text-neutral-200 font-bold truncate" title={f.path}>
                        {f.path}
                      </p>
                      <span className="text-[10px] text-neutral-500">
                        Đang chứa {f.fileCount} tệp đồng bộ
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFolder(f.path)}
                        className={`px-2 py-1 rounded text-[9px] uppercase font-mono tracking-wider font-bold transition cursor-pointer ${
                          f.enabled 
                            ? 'bg-emerald-950/45 border border-emerald-800/40 text-emerald-400' 
                            : 'bg-neutral-900 border border-neutral-750 text-neutral-550'
                        }`}
                        title={f.enabled ? "Thư mục đang được kích hoạt" : "Thư mục đang bị tạm tắt"}
                      >
                        {f.enabled ? 'Đang bật' : 'Tạm tắt'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFolder(f.path)}
                        className="p-1.5 rounded text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition"
                        title="Xóa thư mục"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add folder text field */}
          <form onSubmit={handleAddSubmit} className="space-y-2 border-t border-neutral-800/80 pt-4">
            <label htmlFor="modal-new-folder-input" className="block text-xs font-mono text-neutral-400">
              Nhập đường dẫn Linux để nạp quét (vd: /home/ubuntu/Music/Rock):
            </label>
            <div className="flex gap-2">
              <input
                id="modal-new-folder-input"
                type="text"
                placeholder="Nhập đường dẫn thư mục..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="flex-1 text-xs px-3 py-2 bg-neutral-800 border border-neutral-700 rounded text-neutral-200 focus:outline-none focus:border-[#E95420] font-mono"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-[#E95420] hover:bg-[#E95420]/90 text-xs text-white rounded font-medium transition cursor-pointer flex items-center gap-1 shrink-0 shadow"
              >
                <Plus size={13} /> Thêm Folder
              </button>
            </div>
          </form>
        </div>

        {/* Footer controls */}
        <div className="flex justify-between items-center px-4 py-3 bg-[#242424] border-t border-neutral-800 shrink-0">
          <button
            id="close-scan-modal-btn-footer"
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-neutral-300 hover:text-white rounded hover:bg-neutral-800 transition"
          >
            Hủy và Đóng
          </button>
          
          <button
            id="run-sqlite-scan-btn"
            type="button"
            onClick={() => {
              onScan();
              onClose();
            }}
            disabled={foldersList.filter(f => f.enabled).length === 0}
            className={`px-5 py-2 text-xs text-white rounded font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${accentClass}`}
          >
            <FolderSync size={13} className="animate-spin-slow" />
            Nhấn để Quét Ngay (SQLite Scan)
          </button>
        </div>

      </div>
    </div>
  );
};
