# Tài Liệu Logic Vận Hành Hệ Thống Phát Nhạc (Audio Logic Document)

Tài liệu này tóm tắt hai cải tiến logic cốt lõi được cấu trúc lại cho Trình phát nhạc giúp ứng dụng phản hồi mượt mà và hoạt động đúng chuẩn logic của một trình phát nhạc chuyên nghiệp.

---

## 1. Đồng Bộ Hóa Giao Diện Sidebar Phải (Right Sidebar Integration)

Thay vì sử dụng các thanh trượt ngăn kéo (sliding drawers) rời rạc dưới thanh Player Bar phía dưới màn hình (gây chật hẹp và che khuất nội dung), toàn bộ các bảng bổ trợ đã được quy tụ về một **Sidebar Phải duy nhất (`MetaEditSidebar`)** với giao diện Tab phẳng tiện lợi:

*   **Tab 1: Sửa Thẻ (Details)**
    *   Hiển thị ảnh bìa Album, thông số kỹ thuật tập tin thô (định dạng, kích thước, bitrate, tần số lấy mẫu, đường dẫn tệp trên hệ thống Ubuntu).
    *   Bộ cập nhật siêu dữ liệu ID3/Metadata lưu trực tiếp vào cơ sở dữ liệu SQLite của ứng dụng.
*   **Tab 2: Hàng Đợi (Queue)**
    *   Liệt kê toàn bộ danh sách chuẩn bị phát hiện tại.
    *   Đánh dấu vệt màu cam cam rực đặc trưng của Ubuntu cho bài đang phát trực tiếp.
    *   Cho phép kích hoạt bài hát bất kỳ trong Queue phát ngay lập tức hoặc xóa bài bất kỳ ra khỏi Queue.
*   **Tab 3: Lời Nhạc (Lyrics Sync)**
    *   Đồng bộ hóa thời gian thực (`currentTime`) từ Player Bar để tô sáng dòng lời hát tương ứng.
    *   Tự động cuộn mượt mà (`scrollIntoView` dạng `smooth`) dòng lời nhạc đang hát vào chính giữa khung nhìn của Sidebar.

---

## 2. Logic Nạp Ngữ Cảnh Phát (Contextual Queue Auto-Loading Logic)

### Vấn đề trước đây:
Khi người dùng nhấp phát một ca khúc từ danh sách Album hoặc Playlist, Player chỉ nạp duy nhất bài đó vào Queue. Khi bấm nút **Next/Skip**, trình phát không biết bài hát tiếp theo trong Album/Playlist đó là gì để chuyển tiếp đúng cách.

### Logic chuẩn hóa mới:
Chúng tôi cấu trúc lại các hàm kích hoạt sự kiện `onPlayTrack` và `onTrackSelect` từ kho nhạc chính để nhận thêm tham số ngữ cảnh `contextTracks`:

```typescript
onPlayTrack: (track: Track, contextTracks?: Track[]) => void;
onTrackSelect: (track: Track, contextTracks?: Track[]) => void;
```

#### Cách thức vận hành:
1.  **Phát hiện Ngữ cảnh:** Khi bạn nhấp đúp hoặc bấm nút Phát một bài trong **Playlist X**, **Album Y**, mục **Yêu thích** hoặc danh sách kết quả tìm kiếm, ứng dụng sẽ gửi kèn theo toàn bộ mảng danh sách bài hát thuộc ngữ cảnh đó làm `contextTracks`.
2.  **Định nghĩa lại Queue:** State của `App.tsx` kiểm tra nếu có `contextTracks` truyền vào:
    *   Cập nhật toán bộ hàng đợi `queue` bằng danh mục ngữ cảnh mới này.
    *   Tìm kiếm chỉ mục `index` của bài hát được lựa chọn trong ngữ cảnh đó để cập nhật `currentQueueIndex`.
3.  **Hành vi Bỏ qua (Skip list):** Nút **Next/Prev** và sự kiện tự động chuyển bài khi kết thúc (`onEnded`) sẽ tham chiếu theo `currentQueueIndex` trên hàng đợi thực tế vừa được cập nhật này. Người dùng có thể nghe tuần tự toàn bộ Album/Playlist một cách tự nhiên.
