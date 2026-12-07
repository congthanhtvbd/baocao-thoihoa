/* =====================================================================
   CẤU HÌNH HỆ THỐNG BÁO CÁO ĐỊNH KỲ - UBND PHƯỜNG THỚI HÒA
   ---------------------------------------------------------------------
   Đây là tệp DUY NHẤT cần sửa khi:
     - thêm/bớt đơn vị báo cáo            -> mục donVi
     - thêm mẫu báo cáo mới               -> thêm một phần tử vào mau
     - thêm/bớt chỉ tiêu trong một mẫu    -> sửa truong trong mau tương ứng
   Không cần sửa các tệp HTML/JS khác.

   QUY TẮC QUAN TRỌNG
   1. "id" của mẫu và của chỉ tiêu: chỉ dùng chữ thường không dấu, số, gạch dưới.
   2. Đã phát hành mẫu cho đơn vị dùng thì KHÔNG đổi "id" của chỉ tiêu cũ
      (đổi "nhan" thoải mái). Muốn bỏ chỉ tiêu: xóa dòng đó; muốn thêm: thêm id mới.
   3. Mỗi lần sửa mẫu, tăng "phienBan" lên 1 để trang tổng hợp nhận biết.

   CÁC LOẠI CHỈ TIÊU (loai)
     so        : số nguyên/thập phân >= 0. Tổng hợp = cộng các đơn vị.
     phan-tram : đơn vị tự nhập tỷ lệ 0-100. Tổng hợp = trung bình.
     ty-le     : tự tính = tu / mau x 100 (không nhập). Tổng hợp = tính lại
                 từ tổng tử và tổng mẫu (không lấy trung bình tỷ lệ).
     chon      : chọn một trong luaChon. Tổng hợp = đếm số đơn vị mỗi lựa chọn.
     van-ban   : đoạn văn. Tổng hợp = ghép theo từng đơn vị.
     ngay      : ngày (dd/mm/yyyy).
     bang      : bảng nhiều dòng, khai báo cot (mỗi cột có loai so|van-ban|chon|ngay).
                 Tổng hợp = ghép các dòng của mọi đơn vị, cộng cột số.
   Thuộc tính khác: batBuoc (true/false), donViTinh, huongDan, viDu.
   ===================================================================== */
window.CAU_HINH = {
  ungDung: 'bcdk-thoihoa',          // mã ứng dụng: không đổi sau khi phát hành
  coQuanCapTren: 'ỦY BAN NHÂN DÂN',
  coQuan: 'PHƯỜNG THỚI HÒA',
  diaDanh: 'Thới Hòa',
  donViDauMoi: 'Phòng Văn hóa - Xã hội', // đơn vị tổng hợp

  donVi: [
    { id: 'vp',    ten: 'Văn phòng HĐND và UBND phường' },
    { id: 'kthtdt', ten: 'Phòng Kinh tế, Hạ tầng và Đô thị' },
    { id: 'vhxh',  ten: 'Phòng Văn hóa - Xã hội' },
    { id: 'ttpvhcc', ten: 'Trung tâm Phục vụ hành chính công phường' },
    { id: 'ca',    ten: 'Công an phường' }
  ],

  mau: [
    /* ---------------- MẪU 1 ---------------- */
    {
      id: 'cds_thang',
      phienBan: 1,
      kyHieu: 'BC-CĐS',
      ten: 'Kết quả thực hiện chuyển đổi số',
      kyLoai: 'thang',                 // thang | quy | 6thang | nam
      han: 'Ngày 20 hằng tháng',
      moTa: 'Số liệu chính quyền số, dịch vụ công trực tuyến, xã hội số; đánh giá và nhiệm vụ tháng tới.',
      mauSac: '#1F4E8C',
      phan: [
        { tieuDe: 'Chính quyền số, hạ tầng số', truong: [
          { id: 'vb_di', nhan: 'Tổng số văn bản đi phát hành', loai: 'so', donViTinh: 'văn bản', batBuoc: true },
          { id: 'vb_di_kyso', nhan: 'Văn bản đi được ký số, gửi trên hệ thống quản lý văn bản', loai: 'so', donViTinh: 'văn bản', batBuoc: true },
          { id: 'tl_kyso', nhan: 'Tỷ lệ văn bản đi được ký số', loai: 'ty-le', tu: 'vb_di_kyso', mau: 'vb_di' },
          { id: 'hop_tt', nhan: 'Số cuộc họp tổ chức trực tuyến', loai: 'so', donViTinh: 'cuộc' }
        ]},
        { tieuDe: 'Dịch vụ công trực tuyến', huongDan: 'Đơn vị không tiếp nhận hồ sơ thủ tục hành chính thì nhập 0.', truong: [
          { id: 'hs_tiepnhan', nhan: 'Tổng số hồ sơ thủ tục hành chính tiếp nhận', loai: 'so', donViTinh: 'hồ sơ', batBuoc: true },
          { id: 'hs_tructuyen', nhan: 'Trong đó: hồ sơ nộp trực tuyến', loai: 'so', donViTinh: 'hồ sơ', batBuoc: true },
          { id: 'tl_tructuyen', nhan: 'Tỷ lệ hồ sơ nộp trực tuyến', loai: 'ty-le', tu: 'hs_tructuyen', mau: 'hs_tiepnhan' },
          { id: 'hs_giaiquyet', nhan: 'Số hồ sơ đã giải quyết', loai: 'so', donViTinh: 'hồ sơ' },
          { id: 'hs_dunghan', nhan: 'Trong đó: giải quyết đúng hạn', loai: 'so', donViTinh: 'hồ sơ' },
          { id: 'tl_dunghan', nhan: 'Tỷ lệ hồ sơ giải quyết đúng hạn', loai: 'ty-le', tu: 'hs_dunghan', mau: 'hs_giaiquyet' },
          { id: 'tl_sohoa', nhan: 'Tỷ lệ số hóa hồ sơ, kết quả giải quyết TTHC', loai: 'phan-tram', huongDan: 'Lấy theo số liệu trên Hệ thống thông tin giải quyết TTHC.' }
        ]},
        { tieuDe: 'Xã hội số', truong: [
          { id: 'tuyentruyen', nhan: 'Số lượt tuyên truyền về chuyển đổi số (tin, bài, buổi)', loai: 'so', donViTinh: 'lượt' },
          { id: 'huongdan_dan', nhan: 'Số lượt người dân được hướng dẫn dùng dịch vụ số', loai: 'so', donViTinh: 'lượt' }
        ]},
        { tieuDe: 'Đánh giá chung', truong: [
          { id: 'muc_do', nhan: 'Tự đánh giá mức độ hoàn thành nhiệm vụ trong kỳ', loai: 'chon', batBuoc: true,
            luaChon: ['Hoàn thành tốt', 'Hoàn thành', 'Hoàn thành một phần', 'Chưa hoàn thành'] },
          { id: 'ketqua', nhan: 'Kết quả nổi bật', loai: 'van-ban', batBuoc: true,
            viDu: 'Triển khai ký số 100% văn bản đi của đơn vị; hướng dẫn 120 lượt người dân cài đặt, sử dụng VNeID mức độ 2.' },
          { id: 'khokhan', nhan: 'Khó khăn, vướng mắc', loai: 'van-ban',
            viDu: 'Đường truyền tại bộ phận một cửa chập chờn giờ cao điểm, ảnh hưởng tiếp nhận hồ sơ trực tuyến.' },
          { id: 'dexuat', nhan: 'Đề xuất, kiến nghị', loai: 'van-ban' }
        ]},
        { tieuDe: 'Nhiệm vụ trọng tâm tháng tới', truong: [
          { id: 'nhiemvu', nhan: 'Danh sách nhiệm vụ', loai: 'bang', cot: [
            { id: 'noidung', nhan: 'Nội dung nhiệm vụ', loai: 'van-ban' },
            { id: 'thoihan', nhan: 'Thời hạn', loai: 'ngay' },
            { id: 'phutrach', nhan: 'Người phụ trách', loai: 'van-ban' }
          ]}
        ]}
      ]
    },

    /* ---------------- MẪU 2 ---------------- */
    {
      id: 'csdl_quy',
      phienBan: 1,
      kyHieu: 'BC-CSDL',
      ten: 'Tiến độ cập nhật cơ sở dữ liệu chuyên ngành',
      kyLoai: 'quy',
      han: 'Ngày 15 tháng cuối quý',
      moTa: 'Tình hình cập nhật, làm sạch các cơ sở dữ liệu đơn vị được giao phụ trách.',
      mauSac: '#2F7D5B',
      phan: [
        { tieuDe: 'Tình hình cập nhật từng cơ sở dữ liệu', huongDan: 'Mỗi cơ sở dữ liệu một dòng. Bấm "Thêm dòng" để bổ sung.', truong: [
          { id: 'ds_csdl', nhan: 'Danh sách cơ sở dữ liệu', loai: 'bang', batBuoc: true, cot: [
            { id: 'ten', nhan: 'Tên cơ sở dữ liệu', loai: 'van-ban' },
            { id: 'ban_ghi', nhan: 'Số bản ghi phải cập nhật', loai: 'so' },
            { id: 'da_capnhat', nhan: 'Số bản ghi đã cập nhật', loai: 'so' },
            { id: 'tinh_trang', nhan: 'Tình trạng', loai: 'chon', luaChon: ['Đúng tiến độ', 'Chậm tiến độ', 'Chưa triển khai', 'Hoàn thành'] },
            { id: 'ghichu', nhan: 'Ghi chú', loai: 'van-ban' }
          ]}
        ]},
        { tieuDe: 'Chỉ tiêu tổng hợp', truong: [
          { id: 'tong_ban_ghi', nhan: 'Tổng số bản ghi phải cập nhật', loai: 'so', donViTinh: 'bản ghi', batBuoc: true },
          { id: 'tong_da_cn', nhan: 'Tổng số bản ghi đã cập nhật, làm sạch', loai: 'so', donViTinh: 'bản ghi', batBuoc: true },
          { id: 'tl_capnhat', nhan: 'Tỷ lệ hoàn thành cập nhật', loai: 'ty-le', tu: 'tong_da_cn', mau: 'tong_ban_ghi' },
          { id: 'ngay_rasoat', nhan: 'Ngày rà soát gần nhất', loai: 'ngay' }
        ]},
        { tieuDe: 'Đánh giá', truong: [
          { id: 'khokhan', nhan: 'Khó khăn, vướng mắc', loai: 'van-ban' },
          { id: 'dexuat', nhan: 'Đề xuất, kiến nghị', loai: 'van-ban' }
        ]}
      ]
    }
  ]
};
