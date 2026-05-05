# Hệ Thống Tìm Kiếm Đồ Thất Lạc UEL (UELFMS)


📋 Tổng Quan Dự Án
UELFMS là một ứng dụng web toàn diện được phát triển cho Trường Đại học Kinh tế - Luật (Đại học Quốc gia TP.HCM), nhằm hỗ trợ sinh viên quản lý, tìm kiếm và trao trả đồ thất lạc một cách thông minh và an toàn thông qua việc tích hợp Trí tuệ Nhân tạo (AI).


🎯 Mục Tiêu Dự Án
- Số hóa quy trình: Tạo ra một nền tảng tập trung thay thế cho các bài đăng rải rác trên mạng xã hội.
- Tối ưu hiệu quả với AI: Rút ngắn thời gian tìm kiếm thông qua nhận diện hình ảnh, tìm kiếm bằng giọng nói và tự động gợi ý ghép nối đồ vật.
- Tăng cường bảo mật: Cung cấp kênh giao tiếp an toàn (Chat nội bộ) và hệ thống kiểm duyệt chặt chẽ.
- Quản lý tập trung* Giúp nhà trường/Ban quản trị dễ dàng quản lý, thống kê và hỗ trợ sinh viên.


---


## 👥 Hệ Thống Người Dùng


### 1. 🎓 Sinh Viên (Student/User)
Quyền hạn và chức năng:
- Xem danh sách đồ thất lạc (Lost) và đồ nhặt được (Found).
- Đăng tin mất đồ hoặc nhặt được đồ (kèm hình ảnh, vị trí bản đồ).
- Tìm kiếm thông minh: Bằng văn bản, giọng nói, hoặc tải ảnh lên để AI nhận diện.
- Nhận gợi ý ghép nối (AI tự động đề xuất đồ vật khớp với tin đã đăng).
- Trò chuyện trực tiếp (Chat) với người đăng tin để xác minh và nhận lại đồ.
- Quản lý hồ sơ cá nhân và theo dõi trạng thái bài đăng của mình.
- Báo cáo (Report) các bài đăng hoặc người dùng có dấu hiệu lừa đảo.


### 2. 🛡️ Quản Trị Viên (Admin)
Quyền hạn và chức năng:
- Dashboard: Xem thống kê tổng quan (số lượng bài đăng, tỷ lệ tìm thấy, người dùng mới).
- Kiểm duyệt: Phê duyệt (Approve) hoặc Từ chối (Reject) các bài đăng mới.
- Quản lý Người dùng: Xem danh sách, khóa (Ban) các tài khoản vi phạm.
- Quản lý Báo cáo: Xử lý các báo cáo vi phạm từ cộng đồng.
- Quản lý Hướng dẫn: Tạo và cập nhật các bài viết hướng dẫn an toàn, quy trình nhận đồ.


—
📚 Hướng Dẫn Sử Dụng
🎯 Tài Khoản Demo: Sử dụng các tài khoản sau tương ứng với các Role để test Demo
Sinh viên:


Username: giangnntk24411@st.uel.edu.vn | Password: K244111398
Username: linhnttk24411@st.uel.edu.vn | Password: thaolinh
Admin:
Username: nhidqk24411@st.ue.edu.vn | Password: K244111421


## 🚀 Tính Năng Chính


### 🤖 Tích Hợp AI 
- Image Search: Tải ảnh lên, AI sẽ phân tích đặc điểm và tìm kiếm các món đồ tương tự trong hệ thống.
- Smart Matching: Tự động so sánh dữ liệu đồ Mất và đồ Nhặt được để đưa ra tỷ lệ trùng khớp.
- Voice Search: Hỗ trợ tìm kiếm bằng giọng nói (Speech Recognition).


### 📍 Hệ Thống Bản Đồ (Map)
- Gắn thẻ vị trí: Chọn vị trí chính xác trên bản đồ khuôn viên UEL khi đăng tin.
- Trực quan hóa: Xem vị trí đồ vật trực tiếp trên thẻ thông tin (Item Card).


### 💬 Giao Tiếp & Thông Báo
- Real-time Chat: Hệ thống nhắn tin nội bộ giúp bảo mật thông tin cá nhân (không cần public SĐT/Email nếu không muốn).
- Thông báo: Nhận thông báo khi bài đăng được duyệt, có tin nhắn mới hoặc có gợi ý ghép nối.


### 🌐 Đa Ngôn Ngữ (i18n)
- Hỗ trợ chuyển đổi linh hoạt giữa Tiếng Việt và Tiếng Anh thông qua `LanguageContext`.


---


## 📁 Cấu Trúc Dự Án


```text
unifind-client/
├── 📂 public/                 # Static assets (Images, Map placeholders)
├── 📂 src/
│   ├── 📂 components/         # Reusable UI components
│   │   ├── 📂 admin/          # Admin dashboard components (Tabs, Sidebar)
│   │   ├── ItemCard.tsx       # Component hiển thị đồ vật
│   │   ├── Navbar.tsx         # Thanh điều hướng
│   │   ├── LoginPage.tsx      # Trang đăng nhập
│   │   ├── ProfilePage.tsx    # Trang cá nhân
│   │   └── ... (Các Modals: Chat, Report, Settings, Camera...)
│   ├── 📂 contexts/           # React Contexts
│   │   ├── LanguageContext.tsx# Quản lý đa ngôn ngữ
│   │   └── ConfirmContext.tsx # Quản lý Dialog xác nhận
│   ├── 📂 constants/          # Hằng số và Dữ liệu mẫu
│   │   ├── translations.ts    # File từ điển Đa ngôn ngữ
│   │   └── index.ts           # Mock data (MOCK_ITEMS, USERS_DB...)
│   ├── 📂 services/           # External API & Services
│   │   └── geminiService.ts   # Tích hợp Google Gemini AI
│   ├── 📄 App.tsx             # Main application component
│   ├── 📄 firebase.ts         # Cấu hình Firebase
│   ├── 📄 types.ts            # TypeScript interfaces & types
│   └── 📄 index.css           # Global styles & Tailwind config
├── 📄 package.json            # Dependencies and scripts
├── 📄 vite.config.ts          # Vite configuration
└── 📄 README.md               # This file
```


---


## 🛠️ Cài Đặt và Chạy Dự Án


### 📋 Yêu Cầu Hệ Thống
- **Node.js:** 18.0.0 hoặc cao hơn
- **npm:** 8.0.0 hoặc cao hơn
- **Browser:** Chrome, Firefox, Safari, Edge (phiên bản mới nhất)


### ⚡ Cài Đặt Nhanh


```bash
# 1. Clone repository
git clone [repository-url]
cd unifind-client


# 2. Cài đặt dependencies
npm install


# 3. Cấu hình biến môi trường
# Copy file .env.example thành .env và điền các thông tin API Key
cp .env.example .env


# 4. Chạy development server
npm run dev


# 5. Mở browser tại
http://localhost:3000
```


### 🔧 Scripts Có Sẵn
```bash
npm run dev      # Khởi chạy server phát triển (HMR)
npm run build    # Build source code cho production
npm run preview  # Xem trước bản build production
```


---


## ⚙️ Environment Configuration (`.env`)


Để ứng dụng hoạt động đầy đủ, bạn cần cung cấp các API Keys trong file `.env`:


```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id


GEMINI_API_KEY=your_google_gemini_api_key
```


---


## 📖 Workflow Cơ Bản


### 1. 🔍 Sinh Viên Tìm Đồ
- Đăng nhập vào hệ thống.
- Sử dụng thanh tìm kiếm (Text/Voice) hoặc tải ảnh lên để AI tìm kiếm.
- Lọc theo danh mục (Điện thoại, Ví, Thẻ sinh viên...).
- Nếu thấy đồ của mình, click "Liên hệ" để mở khung Chat với người nhặt.


### 2. 📢 Sinh Viên Đăng Tin
- Click nút "Đăng tin mới" (Dấu +).
- Chọn loại tin: "Mất đồ" hoặc "Nhặt được đồ".
- Điền thông tin, tải ảnh lên và chọn vị trí trên bản đồ.
- Submit để chờ Admin phê duyệt.


### 3. 🛡️ Admin Phê Duyệt
- Đăng nhập với tài khoản Admin.
- Truy cập "Admin Dashboard" -> Tab "Duyệt bài".
- Xem chi tiết bài đăng, kiểm tra hình ảnh/nội dung.
- Click "Approve" để bài đăng hiển thị công khai, hoặc "Reject" nếu vi phạm.


---

