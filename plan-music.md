# 🎵 Kế hoạch phát triển ứng dụng Media Player: Vibe

## 1. Tổng quan dự án
- **Tên dự án:** Vibe
- **Hệ điều hành mục tiêu:** Ubuntu (Linux)
- **Mục đích:** Phần mềm nghe nhạc, quản lý thư viện âm thanh và xem video.
- **Techstack:**
  - **Core/Backend:** Rust + Tauri
  - **Database:** SQLite
  - **Frontend:** HTML/CSS/JS (Khuyến nghị: Vue/React/Svelte + Tailwind CSS)

---

## 2. Tính năng chính (Features)

### 2.1. Homepage (Trang chủ)
- Danh sách Album nổi bật.
- Danh sách Favorites (Yêu thích).
- Danh sách file nhạc đã được quét từ thư mục (Recently Added / Recently Played).

### 2.2. Thư viện Audio (Media, Album, Playlist, Favorites)
- **Danh sách file (Imported):** Liệt kê các file từ folder đã chọn.
- **Album:** Quản lý theo nhóm Album.
- **Playlist:** Quản lý theo danh sách phát tự tạo.
- **Favorites:** Danh sách bài hát yêu thích.
- **Hành động hỗ trợ cho tất cả danh mục trên:**
  - Hiển thị theo List (Danh sách) hoặc View (Dạng lưới/Grid).
  - Sort (Sắp xếp theo tên, ngày thêm, ca sĩ...).
  - Phân trang (Pagination) để tối ưu hiệu năng hiển thị.

### 2.3. Video
- Video Player hỗ trợ chế độ Fullwidth / Fullscreen.
- **[Bổ sung]** Hỗ trợ xem phụ đề (.srt, .ass).
- **[Bổ sung]** Picture-in-Picture (PiP): Thu nhỏ video nổi trên màn hình.

### 2.4. Tìm kiếm (Search)
- Trang kết quả tìm kiếm tổng hợp (bài hát, album, playlist, video).

---

## 3. Giao diện & Trải nghiệm (UI/UX)

### 3.1. Giao diện chung (Layout layout)
- **Header/Sidebar:** Logo ứng dụng, thanh Search.
- **Bottom Player (Khung phát nhạc bên dưới):**
  - Hiển thị thông tin bài hát/video đang phát.
  - Các nút điều khiển cơ bản (Play, Pause, Next, Prev, Volume).
  - Chức năng xem Lyrics (Lời bài hát).
  - Nút mở bộ chỉnh âm EQ (Equalizer).
  - Hiệu ứng Soundwave (sóng âm) khi play bài hát.
- **Mini-player / System Tray [Bổ sung]:**
  - Chế độ thu nhỏ (Always on top).
  - Thu nhỏ ứng dụng xuống System Tray của Ubuntu.

### 3.2. Chức năng tương tác (Modals & Actions)
- **Modal EQ:** Giao diện điều chỉnh dải âm tần (Equalizer).
- **Modal Thêm Album/Playlist:** Khai báo Tên, Mô tả, Hình ảnh mô tả (Cover art).
- **Hành động trên Danh sách file:**
  - Menu ngữ cảnh (Context menu) để: Thêm vào playlist, Thêm vào album, Thêm vào favorites.
  - Sidebar hiển thị thông tin chi tiết khi click vào bài hát/video.
  - **[Bổ sung]** Kéo thả (Drag & Drop) file/folder trực tiếp từ hệ thống vào app.
  - **[Bổ sung]** Bổ sung hàng đợi phát nhạc (Queue / Up Next) và các chế độ phát (Shuffle, Repeat, Gapless).

### 3.3. Chỉnh sửa Meta (Metadata Editing)
- Cho phép chỉnh sửa thông tin bài hát/video (Tên, Ca sĩ, Năm, Thể loại...) trực tiếp từ sidebar hoặc modal.
- Lưu thông tin đã chỉnh sửa vào Database và ghi đè vào file (nếu cần).
- **[Bổ sung]** Tự động fetch metadata / cover art từ internet nếu file thiếu thông tin.

### 3.4. Tích hợp hệ thống Ubuntu [Bổ sung - Quan trọng]
- **Hỗ trợ MPRIS:** Điều khiển nhạc qua menu âm thanh hệ thống (Top bar) của GNOME/Ubuntu.
- Phím tắt toàn cục (Global Hotkeys) và phím tắt trong app (Space để play, mũi tên để tua...).
- Đồng bộ Theme (Dark/Light) với OS.

---

## 4. Quản lý hệ thống File & Thư mục

- **Chức năng Scan:**
  - Thêm file lẻ.
  - Chọn và thêm một/nhiều folder cùng lúc.
- **[Bổ sung] Auto-Watch Folder:** Tự động quét và cập nhật file mới nếu có thay đổi trong thư mục đã thêm, không cần ấn scan thủ công bằng tay.

---

## 5. Style & Settings (Cài đặt & Tùy biến)

- **Đồng bộ Style:** Đảm bảo tính nhất quán về Font, Color, và Giao diện tổng thể.
- **Tùy biến Style (Theming):** Cho phép người dùng thay đổi giao diện theo sở thích.
- **Setting Menu:**
  - Đổi Font chữ.
  - Đổi Bảng màu (Color scheme / Accent colors).
  - Cài đặt hệ thống (Hiển thị tray icon, tắt bật auto-scan...).

---

## 6. Phân chia quy trình Code (Roadmap)

### Giai đoạn 1: MVP - Cốt lõi (Core Playback)
- Setup project Tauri + Frontend Framework.
- Dựng khung giao diện cơ bản (Layout, Sidebar, Bottom Player).
- Đọc file audio/video từ local, truyền path lên Frontend.
- Chạy thử các tính năng phát nhạc/video cơ bản (HTML5 Audio/Video).

### Giai đoạn 2: Database & Quản lý thư viện
- Setup SQLite.
- Xây dựng chức năng Import & Scan thư mục.
- Tích hợp thư viện đọc Metadata từ file (VD: crate `lofty`).
- Đổ dữ liệu ra các trang: Homepage, Media, Album (Làm chức năng phân trang, sort).

### Giai đoạn 3: Tính năng cá nhân hóa & Video
- Xây dựng tính năng Playlist, Favorites.
- Chức năng chỉnh sửa Metadata.
- Hoàn thiện Video Player (Fullwidth, PiP, Subtitles).
- Làm Modals, Search, Context Menu.

### Giai đoạn 4: Trải nghiệm & Tích hợp hệ thống (Polish)
- Tích hợp MPRIS cho Ubuntu (crate `souvlaki`).
- Thêm EQ, hiệu ứng Soundwave (VD: thư viện `wavesurfer.js`).
- Chức năng Auto-watch folder (crate `notify`).
- Hoàn thiện Setting: Đổi Font, Màu sắc, Theming.

---

## 7. Đề xuất Thư viện (Tech Stack Recommendation)
- **Rust (Backend):**
  - `lofty` / `id3`: Đọc, ghi metadata thẻ audio.
  - `notify`: Theo dõi thay đổi thư mục (auto-watch).
  - `sqlx` hoặc `rusqlite`: Giao tiếp với SQLite.
  - `souvlaki`: Tích hợp Media Control (MPRIS) cho Linux.
- **Frontend:**
  - `Tailwind CSS`: Hỗ trợ cấu hình theme/color/font dễ dàng qua CSS variables.
  - `wavesurfer.js`: Render sóng âm thanh (Soundwave).
