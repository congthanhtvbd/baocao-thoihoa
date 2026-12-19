/**
 * BÁO CÁO KẾT QUẢ SỬ DỤNG AI CÔNG VỤ - UBND PHƯỜNG THỚI HÒA
 * Máy chủ Google Apps Script: nhận số liệu từ trang GitHub Pages
 * (congthanhtvbd.github.io/baocao-thoihoa/ai-congvu/) và ghi vào Google Sheet.
 *
 * CÀI ĐẶT (làm một lần):
 *  1. Mở https://script.google.com → Dự án mới → dán toàn bộ tệp này vào Code.gs.
 *  2. Dán ID Google Sheet vào SHEET_ID bên dưới (chuỗi giữa /d/ và /edit trong địa chỉ Sheet).
 *     Sheet đang dùng: "Báo cáo AI công vụ" (Google Drive của đơn vị đầu mối).
 *  3. Chọn hàm khoiTao → Chạy → cấp quyền (lần đầu).
 *  4. Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web
 *       Thực thi với tư cách: Tôi | Người có quyền truy cập: Bất kỳ ai
 *     → sao chép URL dạng .../exec, dán vào API_URL trong ai-congvu/index.html.
 *  5. Mỗi lần sửa mã: Triển khai → Quản lý triển khai → Chỉnh sửa → Phiên bản mới (giữ nguyên URL).
 */

const SHEET_ID = ''; // để trống nếu tạo dự án từ Sheet (Tiện ích mở rộng → Apps Script)

const SH = { CAUHINH: 'AI_CauHinh', DONVI: 'AI_DonVi', BAOCAO: 'AI_BaoCao', LICHSU: 'AI_LichSu' };

const COT_DONVI = ['Mã đơn vị', 'Tên đơn vị', 'Nhóm', 'Mã xác nhận (tùy chọn)', 'Sử dụng'];
const DON_VI_MAC_DINH = [
  ['VP', 'Văn phòng HĐND và UBND phường', 'Phòng chuyên môn', '', 'CÓ'],
  ['VHXH', 'Phòng Văn hóa - Xã hội', 'Phòng chuyên môn', '', 'CÓ'],
  ['KTHTDT', 'Phòng Kinh tế, Hạ tầng và Đô thị', 'Phòng chuyên môn', '', 'CÓ'],
  ['TTPVHCC', 'Trung tâm Phục vụ hành chính công phường', 'Đơn vị', '', 'CÓ']
];

const CAU_HINH_MAC_DINH = [
  ['TIEU_DE', 'Báo cáo kết quả sử dụng AI công vụ', 'Tiêu đề trang và báo cáo'],
  ['KY_BAO_CAO', 'Năm 2026', 'Kỳ báo cáo hiển thị'],
  ['HAN_GUI', '17:00 · 25/12/2026', 'Hạn gửi hiển thị trên trang'],
  ['CAN_CU', 'Tiêu chí 7.2.3 - Bộ chỉ số cải cách hành chính năm 2026', 'Căn cứ chấm điểm'],
  ['DIEM_TOI_DA', '1', 'Điểm tối đa của tiêu chí'],
  ['DON_VI_DAU_MOI', 'Phòng Văn hóa - Xã hội', 'Đơn vị tổng hợp'],
  ['NGUOI_KY', '', 'Họ tên người ký báo cáo tổng hợp'],
  ['CHUC_VU_KY', 'KT. CHỦ TỊCH\nPHÓ CHỦ TỊCH', 'Chức vụ người ký (xuống dòng bằng \\n)'],
  ['KHOA_NHAP', 'KHÔNG', 'Ghi CÓ để khóa, không cho đơn vị gửi thêm'],
  ['MAT_KHAU_QUAN_TRI', '', 'Mật khẩu để thêm/ngừng đơn vị trên trang (để trống = tắt chức năng quản lý trên trang)']
];

const COT_BAOCAO = ['Mã đơn vị', 'Tên đơn vị', 'Tổng số CBCC (a)', 'Số được cấp tài khoản', 'Số sử dụng đủ điều kiện (b)',
  'Tỷ lệ đạt (%)', 'Điểm dự kiến', 'Nền tảng AI sử dụng', 'Ghi chú', 'Người báo cáo', 'Điện thoại', 'Thời điểm gửi', 'Số lần gửi'];
const COT_LICHSU = ['Thời điểm gửi'].concat(COT_BAOCAO.slice(0, 11));

/* ================= HTTP ================= */
function doGet(e) {
  const a = (e && e.parameter && e.parameter.action) || 'data';
  return traVe_(() => a === 'data' ? layDuLieu_() : { ten: 'API báo cáo AI công vụ - phường Thới Hòa', ok: true });
}

function doPost(e) {
  return traVe_(() => {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action === 'data') return layDuLieu_();
    if (body.action === 'submit') return guiBaoCao_(body);
    if (body.action === 'kiemTraQT') { quanTri_(body.mk); return { ok: true, donVi: tatCaDonVi_().map(an_) }; }
    if (body.action === 'themDonVi') return themDonVi_(body);
    if (body.action === 'doiTrangThai') return doiTrangThai_(body);
    throw new Error('Thao tác không hợp lệ: ' + body.action);
  });
}

function traVe_(fn) {
  let out;
  try { out = { ok: true, data: fn() }; } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ================= SHEET ================= */
function ss_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(ten, tieuDe, macDinh) {
  const s = ss_();
  let sh = s.getSheetByName(ten);
  if (!sh) {
    sh = s.insertSheet(ten);
    sh.getRange(1, 1, 1, tieuDe.length).setValues([tieuDe]).setFontWeight('bold').setBackground('#123B5A').setFontColor('#ffffff').setWrap(true);
    sh.setFrozenRows(1);
    if (macDinh && macDinh.length) sh.getRange(2, 1, macDinh.length, macDinh[0].length).setValues(macDinh);
  }
  return sh;
}

function khoiTao() {
  sheet_(SH.CAUHINH, ['Khóa', 'Giá trị', 'Diễn giải'], CAU_HINH_MAC_DINH);
  sheet_(SH.DONVI, COT_DONVI, DON_VI_MAC_DINH);
  sheet_(SH.BAOCAO, COT_BAOCAO);
  sheet_(SH.LICHSU, COT_LICHSU);
  const s = ss_(), mac = s.getSheetByName('Trang tính1') || s.getSheetByName('Sheet1');
  if (mac && s.getSheets().length > 1 && mac.getLastRow() === 0) s.deleteSheet(mac);
  return 'Đã tạo các trang tính AI_*. Có thể triển khai Ứng dụng web.';
}

function doc_(sh) {
  const v = sh.getDataRange().getValues();
  const h = v.shift();
  return v.filter(r => r.some(x => x !== '')).map(r => { const o = {}; h.forEach((k, i) => o[k] = r[i]); return o; });
}

function cauHinh_() {
  const o = {};
  doc_(sheet_(SH.CAUHINH, ['Khóa', 'Giá trị', 'Diễn giải'], CAU_HINH_MAC_DINH)).forEach(r => o[String(r['Khóa']).trim()] = String(r['Giá trị']).replace(/\\n/g, '\n'));
  return o;
}

function tatCaDonVi_() {
  return doc_(sheet_(SH.DONVI, COT_DONVI, DON_VI_MAC_DINH))
    .filter(r => String(r['Mã đơn vị']).trim())
    .map(r => ({ ma: String(r['Mã đơn vị']).trim(), ten: String(r['Tên đơn vị']).trim(), nhom: String(r['Nhóm'] || '').trim(),
      _pin: String(r['Mã xác nhận (tùy chọn)'] || '').trim(), suDung: String(r['Sử dụng'] || 'CÓ').trim().toUpperCase() !== 'KHÔNG' }));
}
const donVi_ = () => tatCaDonVi_().filter(d => d.suDung);
const an_ = d => ({ ma: d.ma, ten: d.ten, nhom: d.nhom, canMa: !!d._pin, suDung: d.suDung });

/* ================= QUẢN LÝ ĐƠN VỊ ================= */
function quanTri_(mk) {
  const dung = String(cauHinh_().MAT_KHAU_QUAN_TRI || '').trim();
  if (!dung) throw new Error('Chưa bật quản lý trên trang: nhập mật khẩu vào dòng MAT_KHAU_QUAN_TRI của trang tính AI_CauHinh.');
  if (String(mk || '') !== dung) throw new Error('Mật khẩu quản trị không đúng.');
}
function maMoi_(ten, daCo) {
  const kd = String(ten).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase();
  let goc = kd.split(/[^A-Z0-9]+/).filter(w => w && !['VA', 'PHUONG', 'THOI', 'HOA'].includes(w)).map(w => w[0]).join('').slice(0, 10) || 'DV';
  let ma = goc, i = 2;
  while (daCo.includes(ma)) ma = goc + (i++);
  return ma;
}
function themDonVi_(p) {
  quanTri_(p.mk);
  const ten = String(p.ten || '').trim().replace(/\s+/g, ' ');
  if (ten.length < 3) throw new Error('Tên đơn vị quá ngắn.');
  const nhom = ['Phòng chuyên môn', 'Đơn vị', 'Khu phố', 'Khác'].includes(p.nhom) ? p.nhom : 'Khác';
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ds = tatCaDonVi_();
    const trung = ds.find(d => d.ten.toLowerCase() === ten.toLowerCase());
    if (trung && trung.suDung) throw new Error('Đơn vị này đã có trong danh sách.');
    const sh = sheet_(SH.DONVI, COT_DONVI, DON_VI_MAC_DINH);
    if (trung) sh.getRange(dongDonVi_(sh, trung.ma), 5).setValue('CÓ');
    else sh.appendRow([maMoi_(ten, ds.map(d => d.ma)), ten, nhom, '', 'CÓ']);
  } finally { lock.releaseLock(); }
  return layDuLieu_();
}
function doiTrangThai_(p) {
  quanTri_(p.mk);
  const sh = sheet_(SH.DONVI, COT_DONVI, DON_VI_MAC_DINH), dong = dongDonVi_(sh, String(p.ma || ''));
  if (!dong) throw new Error('Không tìm thấy đơn vị.');
  sh.getRange(dong, 5).setValue(p.suDung ? 'CÓ' : 'KHÔNG');
  return layDuLieu_();
}
function dongDonVi_(sh, ma) {
  const v = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => String(r[0]).trim());
  const i = v.indexOf(ma); return i > 0 ? i + 1 : 0;
}

const thoiGian_ = d => d instanceof Date ? Utilities.formatDate(d, 'Asia/Ho_Chi_Minh', 'HH:mm:ss dd/MM/yyyy') : String(d || '');

function layDuLieu_() {
  const bc = doc_(sheet_(SH.BAOCAO, COT_BAOCAO)).map(r => ({
    ma: String(r['Mã đơn vị']), a: Number(r['Tổng số CBCC (a)']) || 0, capTK: Number(r['Số được cấp tài khoản']) || 0,
    b: Number(r['Số sử dụng đủ điều kiện (b)']) || 0, nenTang: String(r['Nền tảng AI sử dụng'] || ''), ghiChu: String(r['Ghi chú'] || ''),
    nguoiBC: String(r['Người báo cáo'] || ''), dienThoai: String(r['Điện thoại'] || ''),
    thoiDiem: thoiGian_(r['Thời điểm gửi']), soLan: Number(r['Số lần gửi']) || 1 }));
  const ch = cauHinh_(), coQT = !!String(ch.MAT_KHAU_QUAN_TRI || '').trim();
  delete ch.MAT_KHAU_QUAN_TRI;
  ch.CO_QUAN_TRI = coQT;
  return {
    cauHinh: ch,
    donVi: donVi_().map(an_),
    baoCao: bc,
    capNhat: thoiGian_(new Date())
  };
}

function guiBaoCao_(p) {
  const ch = cauHinh_();
  if (String(ch.KHOA_NHAP || '').toUpperCase() === 'CÓ') throw new Error('Đã hết thời gian tiếp nhận báo cáo.');
  const dv = donVi_().find(d => d.ma === String(p.ma || ''));
  if (!dv) throw new Error('Không tìm thấy đơn vị.');
  if (dv._pin && String(p.pin || '').trim() !== dv._pin) throw new Error('Mã xác nhận của đơn vị không đúng.');
  const a = nguyen_(p.a, 'Tổng số CBCC'), cap = nguyen_(p.capTK, 'Số được cấp tài khoản'), b = nguyen_(p.b, 'Số sử dụng đủ điều kiện');
  if (a <= 0) throw new Error('Tổng số CBCC phải lớn hơn 0.');
  if (cap > a) throw new Error('Số được cấp tài khoản không được vượt tổng số CBCC.');
  if (b > cap) throw new Error('Số sử dụng đủ điều kiện không được vượt số được cấp tài khoản.');
  const max = Number(ch.DIEM_TOI_DA) || 1;
  const tyLe = Math.round(b / a * 10000) / 100, diem = Math.round(b / a * max * 100) / 100;
  const cat = s => String(s || '').slice(0, 500);

  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const now = new Date();
    const sh = sheet_(SH.BAOCAO, COT_BAOCAO);
    const ma = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(r => String(r[0]));
    let dong = ma.indexOf(dv.ma) + 1, lan = 1;
    if (dong > 1) lan = (Number(sh.getRange(dong, 13).getValue()) || 1) + 1; else dong = sh.getLastRow() + 1;
    const row = [dv.ma, dv.ten, a, cap, b, tyLe, diem, cat(p.nenTang), cat(p.ghiChu), cat(p.nguoiBC), cat(p.dienThoai), now, lan];
    sh.getRange(dong, 1, 1, row.length).setValues([row]);
    sheet_(SH.LICHSU, COT_LICHSU).appendRow([now].concat(row.slice(0, 11)));
  } finally { lock.releaseLock(); }
  return layDuLieu_();
}

function nguyen_(v, ten) {
  const n = Number(v);
  if (v === '' || v === null || v === undefined || !Number.isInteger(n) || n < 0) throw new Error(ten + ' phải là số nguyên không âm.');
  return n;
}
