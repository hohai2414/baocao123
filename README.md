# 📊 Training Dashboard - Phân tích dữ liệu đào tạo

Dashboard hiện đại, xử lý hoàn toàn phía client, giúp phân tích dữ liệu đào tạo từ file Excel với AI (Gemini).

## ✨ Tính năng

- 📁 **Drag & Drop upload** file Excel (.xlsx, .xls)
- 🔍 **Tự động nhận diện** header và sheet chính trong file Excel
- 📈 **7 KPI tự động**: Tổng khóa, đăng ký, tham dự thực tế, giờ đào tạo, lượt đào tạo, đánh giá TB, NPS
- 📊 **7 biểu đồ tương tác**: Area, Bar, Pie, Line charts
- 🎛️ **Bộ lọc đa chiều**: Tháng, Khu vực, Kế hoạch, Hình thức ĐT, Phương thức ĐT, Giảng viên
- 🤖 **Báo cáo AI** bằng Gemini API (tiếng Việt)
- 📥 **Xuất báo cáo** `.docx` hoặc `.txt`
- 🔒 **Bảo mật**: API key lưu localStorage, không gửi lên server
- 🌙 **Dark theme** hiện đại với TailwindCSS

## 🚀 Cài đặt & Chạy

### Yêu cầu
- Node.js >= 18
- npm >= 9

### Bước 1: Cài đặt dependencies

```bash
cd dashboard
npm install
```

### Bước 2: Chạy dev server

```bash
npm run dev
```

Mở trình duyệt tại: **http://localhost:5173**

### Bước 3: Sử dụng

1. Kéo thả hoặc click để upload file Excel
2. Dashboard tự động hiển thị KPI và biểu đồ
3. Sử dụng bộ lọc để lọc dữ liệu
4. (Tùy chọn) Nhập Gemini API Key để tạo báo cáo AI
5. Xuất báo cáo AI thành .docx hoặc .txt

## 🏗️ Cấu trúc dự án

```
dashboard/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx              # Entry point
    ├── App.tsx               # Main dashboard component
    ├── index.css             # TailwindCSS v4
    ├── types/
    │   └── index.ts          # TypeScript types & column mapping
    ├── utils/
    │   ├── excelParser.ts    # Excel parsing & header detection
    │   ├── dataProcessor.ts  # KPI, chart, filter computations
    │   ├── geminiApi.ts      # Gemini API integration
    │   └── exportReport.ts   # DOCX & TXT export
    └── components/
        ├── FileUpload.tsx    # Drag & drop file upload
        ├── KPICards.tsx       # KPI metric cards
        ├── Charts.tsx        # All 7 chart types
        ├── Filters.tsx       # Multi-select filter panel
        ├── GeminiKeyInput.tsx # API key input
        └── AIReport.tsx      # AI report display & export
```

## 📋 Cột Excel được hỗ trợ

| Tên cột | Mô tả |
|---------|-------|
| Stt | Số thứ tự |
| Từ ngày / Đến ngày | Thời gian khóa đào tạo |
| Mã NV | Mã nhân viên |
| Giảng viên | Tên giảng viên |
| Đơn vị (Khối/TT/Phòng/Ban) | Đơn vị tổ chức |
| GV Nội bộ/Thuê ngoài | Loại giảng viên |
| Số lượng đăng ký tham gia | Số người đăng ký |
| Khóa đào tạo | Tên khóa đào tạo |
| Hình thức đào tạo | Online/Offline/Hybrid |
| Phương thức đào tạo | E-learning/Classroom... |
| Tổng số lượng tham dự thực tế | Số lượt tham dự |
| Khu vực | Khu vực địa lý |
| Đánh giá đào tạo | Điểm đánh giá |
| Kế hoạch | Trong/ngoài kế hoạch |
| Số giờ đào tạo | Tổng giờ |
| Số lượt đào tạo | Tổng lượt |
| Tháng | Tháng thực hiện |

## 🛠️ Tech Stack

- **React 19** + **TypeScript**
- **Vite** (bundler)
- **TailwindCSS v4**
- **Recharts** (biểu đồ)
- **xlsx** (đọc Excel)
- **docx** + **file-saver** (xuất DOCX)
- **lucide-react** (icons)
- **Gemini API** (AI báo cáo)

## 📝 Ghi chú

- Toàn bộ dữ liệu xử lý trên trình duyệt, không gửi lên server
- API key Gemini chỉ lưu trong localStorage của trình duyệt
- Hỗ trợ responsive, tương thích mobile
