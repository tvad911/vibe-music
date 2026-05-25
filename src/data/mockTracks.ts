/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Track, Album, Playlist } from '../types';

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Lofi Coding Session',
    artist: 'Ubuntu Beats',
    album: 'Lunar Lobster Groove',
    duration: 312,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80',
    type: 'audio',
    path: '/home/ubuntu/Music/Lofi_Coding_Session.mp3',
    genre: 'Lofi Chill',
    year: '2024',
    fileSize: '7.15 MB',
    bitrate: '320 kbps',
    sampleRate: '44.1 kHz',
    isFavorite: true,
    dateAdded: '2026-05-10T08:30:00Z',
    playCount: 42,
    lyrics: `[00:00] -- Nhạc Không Lời --
[00:10] Nhịp điệu lofi nhẹ nhàng đưa bạn vào trạng thái tập trung.
[00:30] Viết từng dòng code, giải quyết từng dòng bug trên Ubuntu.
[00:50] Terminal màu tím Yaru nhấp nháy liên hồi...
[01:10] Cảm nhận nhịp đập của CPU thế hệ mới.
[01:40] Bầu không khí tĩnh lặng trong căn phòng lập trình viên.
[02:10] Vibe gõ bàn phím cơ kết hợp cùng bass trầm ấm.
[02:40] Sắp hoàn thành tác phẩm tuyệt đẹp của bạn.
[03:00] -- Giai điệu dần tắt --`
  },
  {
    id: 'track-2',
    title: 'Retrowave Echoes',
    artist: 'Neon Cyberpunk',
    album: 'Noble Numbat Synth',
    duration: 502,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
    type: 'audio',
    path: '/home/ubuntu/Music/Retrowave_Echoes.mp3',
    genre: 'Synthwave',
    year: '2023',
    fileSize: '11.5 MB',
    bitrate: '320 kbps',
    sampleRate: '48.0 kHz',
    isFavorite: false,
    dateAdded: '2026-05-12T14:20:00Z',
    playCount: 15,
    lyrics: `[00:00] [Tiếng nhạc Synth dồn dập bắt đầu]
[00:15] Bước qua những hành lang ngập tràn ánh đèn neon xanh đỏ.
[00:35] Tương lai là đây, nơi các cỗ máy thực thi lệnh bất kể đêm ngày.
[01:05] Thả hồn mình vào sự phóng khoáng của những dải âm tần analog.
[01:35] Một làn sóng năng lượng lan tỏa khắp không gian.
[02:00] Hãy giữ cho tốc độ luôn ổn định, trên con đường cao tốc kỹ thuật số.
[02:45] Giấc mơ Cyberpunk đang hiện hữu ngay trong màn hình của bạn.
[03:30] Tầm nhìn xa tới chân trời năm thành phố 2077.
[04:15] -- Đạt đỉnh cao trào âm thanh --`
  },
  {
    id: 'track-3',
    title: 'Acoustic Morning Wood',
    artist: 'Golden Pine',
    album: 'Manticore Melodies',
    duration: 384,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
    type: 'audio',
    path: '/home/ubuntu/Music/Acoustic_Morning.mp3',
    genre: 'Acoustic / Folk',
    year: '2022',
    fileSize: '8.79 MB',
    bitrate: '256 kbps',
    sampleRate: '44.1 kHz',
    isFavorite: true,
    dateAdded: '2026-05-15T09:15:00Z',
    playCount: 28,
    lyrics: `[00:00] [Tiếng đàn Guitar thùng mỏ mộc mạc ngân vang]
[00:12] Ánh nắng sớm mai rọi qua ô cửa sổ nhỏ.
[00:25] Từng giọt sương đọng lại trên chiếc lá xanh rì.
[00:45] Hãy gác lại những lo toan của một tuần dài hối hả.
[01:10] Lắng nghe thanh âm mộc mạc từ núi rừng Tây Bắc.
[01:40] Sự bình yên đơn giản là khi ta tĩnh lặng bên tách trà.
[02:15] Nhịp chân nhịp nhàng trên sườn đồi đầy gió lạnh.
[02:50] Tiếng guitar gảy từng nốt đầy ấm áp như cái ôm đầu tiên.`
  },
  {
    id: 'track-4',
    title: 'Epic Orchestral Ascent',
    artist: 'Valhalla Symphony',
    album: 'Lunar Lobster Groove',
    duration: 298,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&q=80',
    type: 'audio',
    path: '/home/ubuntu/Music/Epic_Orchestral_Ascent.mp3',
    genre: 'Cinematic',
    year: '2025',
    fileSize: '6.82 MB',
    bitrate: '320 kbps',
    sampleRate: '48.0 kHz',
    isFavorite: false,
    dateAdded: '2026-05-18T16:45:00Z',
    playCount: 9,
    lyrics: `[00:01] [Dàn nhạc giao hưởng hòa âm hoành tráng]
[00:15] Tiếng kèn Cor rền vang gọi những chiến binh từ giấc ngủ ngàn thu.
[00:35] Bước lên đỉnh núi vinh quang gồ ghề đầy gió tuyết.
[00:55] Chân trời mở rộng ra dưới tầm mắt người thủ lĩnh vĩ đại.
[01:25] Trận chiến cuối cùng sắp sửa bắt đầu...
[02:00] Trống dồn dập thúc giục tinh thần không bao giờ gục ngã!
[02:30] Khúc khải hoàn ca vinh danh những người anh hùng bất tử.`
  },
  {
    id: 'track-5',
    title: 'Deep House Midnight Drive',
    artist: 'Aero Dynamic',
    album: 'Noble Numbat Synth',
    duration: 365,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80',
    type: 'audio',
    path: '/home/ubuntu/Music/Deep_House_Midnight_Drive.mp3',
    genre: 'Deep House',
    year: '2024',
    fileSize: '8.35 MB',
    bitrate: '320 kbps',
    sampleRate: '44.1 kHz',
    isFavorite: true,
    dateAdded: '2026-05-20T23:10:00Z',
    playCount: 31,
    lyrics: `[00:00] [Nhịp Bass trầm rộn rã thúc giục]
[00:20] Chiếc xe mui trần lao vun vút trên xa lộ lúc 2 giờ sáng.
[00:40] Đèn đường nối tiếp nhau kéo dài thành những vệt sáng hư ảo.
[01:10] Hòa mình cùng những nhịp bass lặp lại đầy cuốn hút.
[01:45] Đắm chìm vào màn đêm tịch mịch và những ký ức tuyệt vời.
[02:20] Thấy tự do tuyệt đối trong chuyển động vô tận này.`
  },
  {
    id: 'video-1',
    title: 'Big Buck Bunny (SGI Animation)',
    artist: 'Blender Foundation',
    album: 'Blender Classics',
    duration: 596,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&q=80',
    type: 'video',
    path: '/home/ubuntu/Videos/Big_Buck_Bunny.mp4',
    genre: 'Classics / Animated',
    year: '2008',
    fileSize: '120.4 MB',
    bitrate: '1500 kbps',
    sampleRate: '48.0 kHz',
    isFavorite: true,
    dateAdded: '2026-05-21T11:00:00Z',
    playCount: 18,
    lyrics: `[00:01] Trình chiếu tác phẩm 3D huyền thoại của Blender Foundation.
[00:10] Bunny, chú thỏ khổng lồ tốt bụng thức dậy đón bình minh.
[00:25] Những chú sóc và chim tinh nghịch đang quấy phá chú thỏ.
[01:00] Một vụ ném hạt sồi trúng đầu bắt đầu khơi mào cuộc phản công!
[03:00] Thỏ Bunny bắt đầu thiết kế những bẫy tinh vi để phản đòn.
[05:00] Trận chiến hài hước nổ ra trong khu rừng rực rỡ.`
  },
  {
    id: 'video-2',
    title: 'Elephants Dream (Open Movie Project)',
    artist: 'Blender Project',
    album: 'Blender Classics',
    duration: 653,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    coverUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=300&q=80',
    type: 'video',
    path: '/home/ubuntu/Videos/Elephants_Dream.mp4',
    genre: 'Sci-Fi / Avant-garde',
    year: '2006',
    fileSize: '142.1 MB',
    bitrate: '1800 kbps',
    sampleRate: '48.0 kHz',
    isFavorite: false,
    dateAdded: '2026-05-22T15:30:00Z',
    playCount: 5,
    lyrics: `[00:01] Phim ngắn 3D mã nguồn mở đầu tiên của thế giới.
[00:15] Bước vào một thế giới kỳ lạ cấu trúc từ những bánh răng khổng lồ.
[00:45] Hai nhân vật chính: Proog thông thái và Emo vụng về bắt đầu khám phá.
[01:30] Proog giới thiệu về cỗ máy điều khiển thế giới xung quanh họ.
[03:00] Sự xung đột tư tưởng bắt đầu làm nứt vỡ không gian mơ mộng.`
  }
];

export const INITIAL_ALBUMS: Album[] = [
  {
    id: 'album-1',
    name: 'Lunar Lobster Groove',
    artist: 'Ubuntu Beats',
    description: 'Bản nhạc rộn rã lấy cảm hứng từ phiên bản Ubuntu 23.04 đầy sức sống.',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80',
    year: '2024'
  },
  {
    id: 'album-2',
    name: 'Noble Numbat Synth',
    artist: 'Neon Cyberpunk',
    description: 'Chuyến hành trình âm nhạc điện tử, hoài niệm Thập niên 80 cùng phiên bản Ubuntu 24.04 LTS.',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
    year: '2024'
  },
  {
    id: 'album-3',
    name: 'Blender Classics',
    artist: 'Blender Foundation',
    description: 'Các thước phim 3D cổ điển mang tính lịch sử của nền công nghiệp phim mã nguồn mở.',
    coverUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&q=80',
    year: '2008'
  },
  {
    id: 'album-4',
    name: 'Manticore Melodies',
    artist: 'Golden Pine',
    description: 'Thanh âm mộc mạc thư thái cho ngày mới đầy năng lượng tập trung.',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
    year: '2023'
  },
  {
    id: 'album-5',
    name: 'Focal Fossa Chillout',
    artist: 'Ubuntu Beats',
    description: 'Những bản nhạc nhẹ nhàng thư thái được phát hành song song bản 20.04 LTS.',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80',
    year: '2020'
  },
  {
    id: 'album-6',
    name: 'Jammy Jellyfish Pop',
    artist: 'Yaru Acoustic',
    description: 'Nhạc trẻ trung sinh động ngập tràn hứng khởi đón chào kỷ nguyên Jammy Jellyfish.',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&q=80',
    year: '2022'
  },
  {
    id: 'album-7',
    name: 'Oracular Oriole Beats',
    artist: 'Neon Cyberpunk',
    description: 'Một cái nhìn đầy táo bạo về tương lai với các thiết kế âm thanh cực kỳ hiện đại.',
    coverUrl: 'https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&q=80',
    year: '2024'
  },
  {
    id: 'album-8',
    name: 'Bionic Beaver Retro',
    artist: 'Golden Pine',
    description: 'Sự hòa quyện tuyệt vời giữa nhạc dân gian mộc và tiếng gõ cơ của kỷ nguyên Beaver.',
    coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&q=80',
    year: '2018'
  },
  {
    id: 'album-9',
    name: 'Xenial Xerus Dub',
    artist: 'Valhalla Symphony',
    description: 'Thể nghiệm nhạc Dub huyền thoại của năm 2016 cổ điển.',
    coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&q=80',
    year: '2016'
  },
  {
    id: 'album-10',
    name: 'Disco Dingo Electro',
    artist: 'Aero Dynamic',
    description: 'Bản khiêu vũ nhạc điện tử sống động trên nền tảng GNOME 3.32.',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
    year: '2019'
  }
];

export const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'playlist-1',
    name: 'Chill Coding Tunes 💻',
    description: 'Danh sách bài hát được tuyển chọn để tăng tối đa sự tập trung cao độ khi code trên máy Ubuntu.',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80',
    trackIds: ['track-1', 'track-2', 'track-3', 'track-5']
  },
  {
    id: 'playlist-2',
    name: 'Sunset Cruise 🌅',
    description: 'Những nhịp điệu hoàn hảo cho một buổi lái xe vào lúc hoàng hôn, tràn ngập năng lượng điện tử.',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
    trackIds: ['track-2', 'track-5', 'track-4']
  }
];

export const PRESET_FOLDERS = [
  { path: '/home/ubuntu/Music', fileCount: 5, enabled: true },
  { path: '/home/ubuntu/Videos', fileCount: 2, enabled: true },
  { path: '/home/ubuntu/Downloads/Media', fileCount: 0, enabled: false },
  { path: '/var/lib/media', fileCount: 0, enabled: false }
];
