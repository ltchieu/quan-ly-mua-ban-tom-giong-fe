# Dự Án Quản Lý Mua Bán & Tồn Kho Tôm Giống (Frontend)

Dự án **Quản lý Tôm Giống** là một ứng dụng Web Front-end được xây dựng bằng **React**, **TypeScript**, **Vite** và **Material-UI (MUI)**. Hệ thống được thiết kế để hỗ trợ các doanh nghiệp, trại giống thủy sản quản lý toàn diện quy trình nhập/xuất tôm giống, theo dõi chi tiết từng lô hàng, quản lý kho bãi, khách hàng, nhà cung cấp, đồng thời cung cấp báo cáo thống kê trực quan về doanh thu và lợi nhuận.

---

## 📌 Các Tính Năng Chính

### 1. Dashboard & Báo Cáo Thống Kê (Overview)
*   **KPI Cards:** Hiển thị tổng quan các chỉ số quan trọng như tổng doanh thu, tổng chi phí, lợi nhuận ước tính, tồn kho ước tính, tổng số lô hàng, số lô hàng đang hoạt động, tổng số khách hàng và nhà cung cấp.
*   **Biểu đồ Doanh thu & Lợi nhuận:** Phân tích biến động tài chính theo thời gian.
*   **Thống kê Sản phẩm:** Danh sách các loại tôm giống và tính chất bán chạy nhất (Top Products).
*   **Trạng thái Lô hàng:** Biểu đồ phân bố trạng thái các lô hàng đang hoạt động/đã đóng.
*   **Đối tác hàng đầu:** Xếp hạng các khách hàng mua nhiều nhất (Top Customers) và nhà cung cấp lớn nhất (Top Suppliers).
*   **Cảnh báo tồn kho thấp:** Hệ thống tự động cảnh báo các lô hàng có số lượng tồn dưới mức tối thiểu.

### 2. Quản Lý Nhập Hàng (Import Management)
*   Quản lý danh sách các phiếu nhập hàng từ nhà cung cấp.
*   Tạo mới phiếu nhập hàng, quản lý đơn giá, số lượng nhập, phân loại theo từng lô hàng và tính chất của tôm giống.
*   Theo dõi trạng thái thanh toán đơn nhập hàng (Đã thanh toán, Chưa thanh toán, v.v.).

### 3. Quản Lý Xuất Hàng / Bán Hàng (Export Management)
*   Lập phiếu xuất hàng cho khách hàng, tự động đối chiếu số lượng thực tế trong kho.
*   Hỗ trợ thiết lập mức khấu trừ hao hụt khi xuất giao tôm giống.
*   Hỗ trợ ghi nhận thông tin trả hàng (số lượng trả lại, lý do trả lại) và tự động tính toán lại thành tiền.

### 4. Quản Lý Lô Hàng & Tồn Kho (Batch & Inventory)
*   **Lô hàng (Batches):** Theo dõi vòng đời của từng lô tôm giống từ khi nhập, trạng thái hoạt động cho đến khi xuất hết.
*   **Tồn kho (Inventory):** Quản lý chi tiết lượng tôm tồn kho thực tế của từng lô hàng tương ứng với các đặc tính sinh học (kích cỡ, độ sạch bệnh, chủng loại).

### 5. Quản Lý Danh Mục Đối Tác & Sản Phẩm
*   **Khách hàng & Nhà cung cấp:** Lưu trữ thông tin liên hệ, lịch sử giao dịch và công nợ.
*   **Tôm giống:** Định nghĩa danh mục các loại tôm giống (ví dụ: Tôm thẻ chân trắng, Tôm sú,...) và các đặc tính kèm theo (tính chất tôm).

### 6. Bảo Mật & Phân Quyền (Authentication & Authorization)
*   Đăng nhập hệ thống bằng tài khoản được cấp.
*   Quản lý phiên đăng nhập an toàn sử dụng JWT (Access Token & Refresh Token) giúp duy trì trạng thái đăng nhập tự động (`PersistLogin`).
*   Phân quyền người dùng chặt chẽ giữa hai vai trò: **ADMIN** và **STAFF**.

---

## 🛠️ Công Nghệ Sử Dụng

### Frontend
*   **React 19 & TypeScript:** Ngôn ngữ và thư viện cốt lõi giúp xây dựng giao diện động, kiểu dữ liệu an toàn.
*   **Vite:** Công cụ build tool thế hệ mới tối ưu tốc độ phát triển.
*   **React Router DOM v7:** Quản lý định tuyến và điều hướng trang.
*   **Material UI (MUI) v7 / Emotion:** Thư viện UI Component cao cấp thiết kế giao diện theo phong cách Modern Beige (Notion Beige Theme).
*   **Axios:** Thư viện gửi HTTP Request kết hợp Interceptor để tự động đính kèm Token và xử lý Refresh Token khi Access Token hết hạn.
*   **FontAwesome & Material Icons:** Bộ icon phong phú phục vụ giao diện trực quan.

### Database (Cơ sở dữ liệu)
*   Hệ quản trị CSDL sử dụng: **SQL Server** (cấu trúc chi tiết được định nghĩa trong file [DB_final.sql](file:///e:/Hoc%20Tap/Quan%20ly%20tom%20giong/Frontend/quan-ly-tom-giong/src/DB_final.sql)).

---

## 📁 Cấu Trúc Thư Mục Dự Án

```text
src/
├── api/             # Cấu hình Axios, các hàm gọi API và API Interceptors
├── component/       # Các components dùng chung (Layout, Sidebar, Navbar, PersistLogin,...)
├── context/         # React Context quản lý Global State (AuthContext, ThemeContext,...)
├── hook/            # Custom Hooks (useAuth, useAxiosPrivate, useRefreshToken,...)
├── model/           # Các TypeScript Interfaces định nghĩa kiểu dữ liệu (Models)
├── pages/           # Các trang giao diện chính của ứng dụng
│   ├── Overview/    # Dashboard & Thống kê
│   ├── Import/      # Quản lý Nhập hàng
│   ├── Export/      # Quản lý Xuất hàng / Bán hàng
│   ├── Batch/       # Quản lý Lô hàng
│   ├── Inventory/   # Quản lý Tồn kho
│   ├── Shrimp/      # Danh mục Tôm giống
│   ├── Customer/    # Danh mục Khách hàng
│   ├── Supplier/    # Danh mục Nhà cung cấp
│   └── Login.tsx    # Giao diện Đăng nhập
├── route/           # Cấu hình định tuyến chi tiết (AppRoutes, ProtectedRoute)
├── service/         # Các lớp dịch vụ phụ trợ
├── theme/           # Định nghĩa cấu hình màu sắc và typography của hệ thống (Notion Beige)
├── utils/           # Các hàm tiện ích (Format tiền tệ, định dạng ngày tháng,...)
├── App.tsx          # Điểm bắt đầu của ứng dụng React
└── index.tsx        # Render ứng dụng lên DOM của trình duyệt
```

---

## 🗄️ Sơ Đồ Cơ Sở Dữ Liệu (Database Schema)

Hệ thống hoạt động dựa trên các bảng cơ sở dữ liệu chính sau:
*   `users`: Lưu trữ thông tin tài khoản người dùng (`ADMIN` hoặc `STAFF`).
*   `khach_hang` & `nha_cung_cap`: Quản lý thông tin đối tác mua/bán.
*   `tom` & `tinh_chat` & `tinhchat_tom`: Quản lý danh mục loại tôm giống và các đặc tính của chúng.
*   `lo_hang`: Quản lý các lô hàng cụ thể.
*   `nhap_hang` & `ctnhap_hang`: Lưu trữ thông tin hóa đơn nhập hàng và chi tiết nhập (liên kết với lô hàng và tính chất tôm).
*   `xuat_hang` & `ctxuat_hang`: Lưu trữ thông tin hóa đơn xuất hàng và chi tiết xuất (liên kết với chi tiết nhập hàng để theo dõi nguồn gốc và lượng tồn kho).

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án

### 📋 Yêu cầu hệ thống
*   Đã cài đặt **Node.js** (Khuyến nghị phiên bản LTS mới nhất).

### ⚙️ Các bước thực hiện

1.  **Clone dự án về máy:**
    ```bash
    git clone <repository-url>
    cd quan-ly-tom-giong
    ```

2.  **Cài đặt các thư viện phụ thuộc:**
    ```bash
    npm install
    ```

3.  **Khởi chạy dự án ở chế độ phát triển (Development Mode):**
    ```bash
    npm run dev
    ```
    Sau khi chạy lệnh, truy cập địa chỉ localhost được hiển thị trên terminal (thông thường là `http://localhost:5173`) để trải nghiệm ứng dụng.

4.  **Xây dựng phiên bản sản xuất (Production Build):**
    ```bash
    npm run build
    ```
    Thư mục bản build tối ưu sẽ được tạo ra tại `/dist` (hoặc `/build`), sẵn sàng để deploy lên máy chủ.

---

## ⚠️ Lưu Ý Khi Phát Triển UI

*   **Quy định về Layout Grid:** Luôn tuân thủ cú pháp Grid mới của Material UI (MUI v5/v6+) theo tài liệu chính thức tại [MUI React Grid](https://mui.com/material-ui/react-grid/). Ưu tiên sử dụng component `<Grid2>` (hoặc cú pháp import trực tiếp từ `@mui/material`) để tránh các lỗi hiển thị hoặc cảnh báo không tương thích (deprecated) của phiên bản cũ.
*   **Hệ thống màu sắc:** Tuân thủ hệ màu **Notion Beige** được định nghĩa trong file `design.md` nhằm đảm bảo tính nhất quán của thiết kế trên toàn bộ giao diện ứng dụng.
