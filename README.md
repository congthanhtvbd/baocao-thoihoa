# Hệ thống báo cáo định kỳ - UBND phường Thới Hòa (bản web tĩnh)

Webapp chạy hoàn toàn trên trình duyệt, đăng miễn phí trên **GitHub Pages**, **không dùng Google Apps Script**, không cần máy chủ, không cần cơ sở dữ liệu. Cùng nguyên lý với trang tham khảo `huynguyennt.github.io/quantridulieucoban-moi`, có bổ sung trang **tổng hợp nhiều đơn vị**.

## Cách hoạt động

```
Đơn vị (5 đơn vị)                         Đơn vị đầu mối (Phòng VHXH)
─────────────────                         ───────────────────────────
index.html  → nhập thông tin đơn vị       tong-hop.html
bao-cao.html → nhập số liệu (tự lưu)        ├ kéo thả các tệp .json
             → Xem / In (đúng thể thức)     ├ theo dõi đơn vị đã gửi / chưa gửi
             → Nộp báo cáo = tải tệp .json  ├ bảng số liệu + biểu đồ toàn phường
                    │                       ├ Xuất Excel (CSV)
                    └── gửi qua QLVB/Zalo ──┤ Dự thảo báo cáo tổng hợp (in/PDF)
                                            └ Tải bản tổng hợp (.json lưu trữ)
```

- Số liệu lưu bằng `localStorage` trên máy đang dùng, tự lưu sau 0,4 giây ngừng gõ.
- Tỷ lệ % tự tính; khi tổng hợp, tỷ lệ toàn phường được **tính lại từ tổng tử số/tổng mẫu số** (không lấy trung bình cộng tỷ lệ).
- Mỗi tệp nộp có **mã kiểm tra**: tệp bị sửa tay ngoài hệ thống sẽ bị cảnh báo khi nạp.
- Bản in theo thể thức Nghị định 30/2020/NĐ-CP: Times New Roman 14, lề A4 20-15-20-30 mm, quốc hiệu, tiêu ngữ, nơi nhận, chữ ký.

## Các tệp

| Tệp | Nội dung |
|---|---|
| `index.html` | Trang chính: thông tin đơn vị, chọn mẫu, tiến độ kỳ hiện tại, sao lưu/khôi phục |
| `bao-cao.html` | Trang nhập báo cáo (dựng tự động từ cấu hình) |
| `tong-hop.html` | Trang tổng hợp dành cho đơn vị đầu mối |
| `assets/cau-hinh.js` | **Tệp cấu hình duy nhất cần sửa**: danh sách đơn vị, các mẫu báo cáo, chỉ tiêu |
| `assets/app.js` | Thư viện xử lý dùng chung |
| `assets/style.css` | Giao diện và thể thức bản in |

## Thêm mẫu báo cáo hoặc chỉ tiêu mới

Mở `assets/cau-hinh.js`, sao chép một khối mẫu có sẵn rồi sửa. Hướng dẫn chi tiết các loại chỉ tiêu (`so`, `phan-tram`, `ty-le`, `chon`, `van-ban`, `ngay`, `bang`) ghi ngay đầu tệp. Không cần sửa HTML.

Ví dụ thêm một chỉ tiêu vào mẫu chuyển đổi số:

```js
{ id: 'camera_ai', nhan: 'Số camera giám sát kết nối trung tâm', loai: 'so', donViTinh: 'camera' },
```

Lưu ý: không đổi `id` của chỉ tiêu đã dùng; tăng `phienBan` của mẫu mỗi lần sửa.

## Đăng lên GitHub Pages

1. Đăng nhập GitHub → **New repository** → đặt tên (ví dụ `baocao-thoihoa`) → chọn **Public** → Create.
2. **Add file → Upload files** → kéo cả thư mục (gồm `index.html`, `bao-cao.html`, `tong-hop.html`, thư mục `assets`) → **Commit changes**.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, thư mục `/ (root)` → **Save**.
4. Sau 1-2 phút, địa chỉ có dạng `https://<tài-khoản>.github.io/baocao-thoihoa/`.

Mỗi lần sửa `cau-hinh.js`, tải tệp mới lên đè tệp cũ; trang tự cập nhật sau 1-2 phút. Có thể mở `index.html` trực tiếp trên máy để dùng thử mà không cần đăng.

## Lưu ý bảo mật và vận hành

- Mã nguồn (gồm danh sách chỉ tiêu) công khai trên GitHub; **số liệu của đơn vị thì không** lên mạng, chỉ nằm trên máy và trong tệp `.json`.
- Không dùng cho số liệu thuộc danh mục bí mật nhà nước hoặc dữ liệu cá nhân của công dân.
- Số liệu mất nếu dùng cửa sổ ẩn danh, xóa dữ liệu trình duyệt, đổi máy: tệp `.json` đã nộp chính là bản sao lưu (nạp lại bằng nút **Mở tệp**).
- Tệp CSV mở được bằng Excel; nếu Excel hiển thị số thập phân sai, dùng Data → From Text/CSV, chọn dấu phân cách là dấu phẩy.

## Báo cáo kết quả sử dụng AI công vụ (`ai-congvu/`)

Trang theo mô hình trang báo cáo cấp xã của Sở KH&CN (tiêu chí 7.2.3), áp dụng cho 4 đầu mối: Văn phòng HĐND và UBND, Phòng KT-HT-ĐT, Phòng VHXH, Trung tâm Phục vụ hành chính công; số liệu ghi vào Google Sheet riêng **"Báo cáo AI công vụ"** qua Apps Script.

| Tệp | Nội dung |
|---|---|
| `ai-congvu/index.html` | Trang nhập và theo dõi: tiến độ, danh sách đơn vị, nút **Xuất báo cáo thống kê số liệu** (Excel, Word, PDF, CSV) |
| `ai-congvu/Code.gs` | Mã Apps Script ghi vào Google Sheet (không đăng lên GitHub cũng được) |

**Cài đặt:** làm theo hướng dẫn đầu tệp `Code.gs` (dán ID Sheet → chạy `khoiTao` → Triển khai Ứng dụng web, Bất kỳ ai), sau đó dán URL `.../exec` vào `API_URL` trong `ai-congvu/index.html`. Khi `API_URL` để trống, trang chạy chế độ dùng thử (lưu trên máy).

**Quản trị trên Google Sheet:**
- `AI_DonVi`: thêm/bớt/sửa tên đơn vị; cột *Mã xác nhận* (tùy chọn) để chỉ đơn vị có mã mới gửi được.
- `AI_CauHinh`: kỳ báo cáo, hạn gửi, điểm tối đa, người ký; ghi `CÓ` ở `KHOA_NHAP` để khóa tiếp nhận.
- `AI_BaoCao`: bản mới nhất của từng đơn vị; `AI_LichSu`: mọi lần gửi (phục vụ đối soát).
