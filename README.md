# CEODORA v3.3 — Văn phòng 3D 19 AI Agent (Android APK & Windows EXE)

Hệ thống quản trị & phân tích đầu tư chứng khoán Việt Nam với:
- **Văn phòng 3D WebGL (Three.js)** mặt cắt 6 phòng ban nội thất thực tế, đồng hồ giờ thực + đồng hồ treo tường 3D, bể cá thủy sinh & 3 thú cưng (`Bơ`, `Cam`, `Miu`).
- **Chế độ Ca Đêm tiết kiệm API:** Khi chuyển tối, 14 nhân viên mở cửa kính ra ngoài nghỉ, chỉ giữ **5/19 nhân viên trực ca đêm** (`01`, `04`, `07`, `09`, `12`), giảm token & giãn chu kỳ quét tin gấp đôi (`×2`).
- **Lịch nghỉ giải lao cố định** (`10:15`, `12:00`, `15:15`), đi đứng theo lối hành lang vuông góc không xuyên bàn/vách kính, ngồi đúng ghế xoay gập đầu gối & gặp nhau tự quay mặt trò chuyện.
- **Đa API miễn phí + dự phòng tự động:** Google Gemini Free, Groq Free, OpenRouter (`:free`), và **1 API tùy chỉnh bất kỳ** (chuẩn OpenAI `/chat/completions`, tương thích Ollama/LM Studio/DeepSeek...).
- **Theo dõi `% Quota` trung thực** (chưa kết nối thì hiển thị `— / Chưa đo`, không báo `100%` xanh ảo).
- **Xuất File Báo Cáo `.html` / `.json`** kèm biểu đồ và **link chính thống** (`HOSE`, `HNX`, `UBCKNN`, `Vietstock`, `CafeF`, `FireAnt`, `Google News`).
- **Bảng Test giao diện Mobile** ngay trên header (iPhone / Android / Pro Max / Xoay ngang-dọc).

## Cách tải file `.apk` (Android) & `.exe` (Windows) từ GitHub Actions
1. Vào tab **Actions** trên repo này.
2. Đợi 2 workflow chạy xong tích xanh:
   - **`Build CEODORA Android APK`** → cuộn xuống **Artifacts** → tải **`CEODORA-v3.3-Android-APK`** → giải nén lấy `app-debug.apk` cài lên điện thoại Android.
   - **`Build CEODORA Windows EXE`** → cuộn xuống **Artifacts** → tải **`CEODORA-v3.3-Windows-EXE`** → giải nén lấy `CEODORA-v3.3-Portable.exe` chạy trực tiếp trên Windows (không cần cài đặt).

*(Lưu ý: Khi chạy lần đầu trên Windows SmartScreen có thể báo cảnh báo do file portable chưa ký chứng chỉ EV — chọn `More info → Run anyway`.)*
