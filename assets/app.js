/* Thư viện dùng chung - Hệ thống báo cáo định kỳ (bản tĩnh, chạy trên GitHub Pages)
   Không dùng thư viện ngoài, không gửi dữ liệu đi đâu. Dữ liệu lưu trên trình duyệt (localStorage)
   và trao đổi bằng tệp .json. */
(function () {
  'use strict';
  const CH = window.CAU_HINH;
  const VER = 1;
  const PREFIX = CH.ungDung + '.' + VER + '.';

  /* ---------- tiện ích ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmtSo = (n, d = 2) => (n === null || n === undefined || n === '' || isNaN(n)) ? '' : Number(n).toLocaleString('vi-VN', { maximumFractionDigits: d });
  const soHoa = v => { if (v === '' || v === null || v === undefined) return null; const n = Number(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
  const khongDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^0-9A-Za-z]+/g, '_').replace(/^_|_$/g, '');
  const fmtNgay = v => { if (!v) return ''; const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : v; };
  const thoiGian = iso => { try { return new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { return iso; } };

  /* ---------- lưu trữ ---------- */
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(PREFIX + k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} },
    keys() { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIX)) o.push(k.slice(PREFIX.length)); } } catch (e) {} return o; }
  };

  /* ---------- mẫu, đơn vị ---------- */
  const layMau = id => CH.mau.find(m => m.id === id);
  const layDonVi = id => CH.donVi.find(d => d.id === id);
  const moiTruong = mau => mau.phan.flatMap(p => p.truong);
  const truongNhap = mau => moiTruong(mau).filter(t => t.loai !== 'ty-le');

  /* ---------- kỳ báo cáo ---------- */
  const LA_MA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
  const QUY_LM = ['', 'I', 'II', 'III', 'IV'];
  const SO_KY = { thang: 12, quy: 4, '6thang': 2, nam: 1 };
  function kyMa(loai, nam, so) {
    if (loai === 'thang') return `${nam}-T${String(so).padStart(2, '0')}`;
    if (loai === 'quy') return `${nam}-Q${so}`;
    if (loai === '6thang') return `${nam}-H${so}`;
    return `${nam}-N`;
  }
  function kyTach(ma) {
    const m = String(ma).match(/^(\d{4})-(?:([TQH])(\d+)|N)$/);
    if (!m) return null;
    return { nam: +m[1], so: m[3] ? +m[3] : 1 };
  }
  function kyNhan(ma) {
    const m = String(ma).match(/^(\d{4})-(?:([TQH])(\d+)|N)$/);
    if (!m) return ma;
    const nam = m[1], l = m[2], s = +m[3];
    if (l === 'T') return `tháng ${s} năm ${nam}`;
    if (l === 'Q') return `quý ${LA_MA[s]} năm ${nam}`;
    if (l === 'H') return s === 1 ? `6 tháng đầu năm ${nam}` : `6 tháng cuối năm ${nam}`;
    return `năm ${nam}`;
  }
  function kyHienTai(loai, d = new Date()) {
    const nam = d.getFullYear(), th = d.getMonth() + 1;
    if (loai === 'thang') return kyMa(loai, nam, th);
    if (loai === 'quy') return kyMa(loai, nam, Math.ceil(th / 3));
    if (loai === '6thang') return kyMa(loai, nam, th <= 6 ? 1 : 2);
    return kyMa(loai, nam, 1);
  }
  /* Gắn bộ chọn kỳ (năm + số kỳ) vào phần tử, gọi onChange(ma) khi đổi */
  function boChonKy(el, loai, ma, onChange) {
    const t = kyTach(ma) || kyTach(kyHienTai(loai));
    const y0 = new Date().getFullYear();
    let html = '';
    if (loai !== 'nam') {
      html += `<select data-k="so" aria-label="Kỳ">` + Array.from({ length: SO_KY[loai] }, (_, i) => i + 1).map(i => {
        const nh = loai === 'thang' ? 'Tháng ' + i : loai === 'quy' ? 'Quý ' + LA_MA[i] : (i === 1 ? '6 tháng đầu năm' : '6 tháng cuối năm');
        return `<option value="${i}"${i === t.so ? ' selected' : ''}>${nh}</option>`;
      }).join('') + `</select>`;
    }
    html += `<select data-k="nam" aria-label="Năm">` + [y0 - 2, y0 - 1, y0, y0 + 1].map(y => `<option value="${y}"${y === t.nam ? ' selected' : ''}>Năm ${y}</option>`).join('') + `</select>`;
    el.innerHTML = html;
    el.addEventListener('change', () => {
      const so = $('[data-k=so]', el) ? +$('[data-k=so]', el).value : 1;
      onChange(kyMa(loai, +$('[data-k=nam]', el).value, so));
    });
  }

  /* ---------- hồ sơ người lập ---------- */
  const layHoSo = () => ls.get('hoso') || {};
  const luuHoSo = h => ls.set('hoso', h);

  /* ---------- tính tỷ lệ ---------- */
  function tyLe(du, t) {
    const a = soHoa(du[t.tu]), b = soHoa(du[t.mau]);
    if (a === null || b === null || b === 0) return null;
    return Math.round(a / b * 10000) / 100;
  }

  /* ---------- dựng biểu mẫu ---------- */
  function oNhap(t, cot) {
    const id = cot ? `data-c="${t.id}"` : `data-f="${t.id}"`;
    if (t.loai === 'so') return `<input type="number" ${id} min="0" step="any" inputmode="decimal" class="so">`;
    if (t.loai === 'phan-tram') return `<span class="pt"><input type="number" ${id} min="0" max="100" step="any" inputmode="decimal" class="so"> %</span>`;
    if (t.loai === 'ngay') return `<input type="date" ${id}>`;
    if (t.loai === 'chon') return `<select ${id}><option value="">- Chọn -</option>${t.luaChon.map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
    if (t.loai === 'van-ban') return cot ? `<textarea ${id} rows="1"></textarea>` : `<textarea ${id} rows="3" class="big"></textarea>`;
    return '';
  }
  function dongBang(t) { return `<tr>${t.cot.map(c => `<td>${oNhap(c, true)}</td>`).join('')}<td class="xoa"><button type="button" class="btn nho warn" data-act="xoa-dong" aria-label="Xóa dòng">✕</button></td></tr>`; }

  function dungBieuMau(mau, el) {
    let stt = 0;
    el.innerHTML = mau.phan.map((p, pi) => `
      <section class="sec">
        <h2><span class="lm">${LA_MA[pi + 1] || pi + 1}.</span> ${esc(p.tieuDe)}</h2>
        ${p.huongDan ? `<p class="hd">${esc(p.huongDan)}</p>` : ''}
        <div class="fields">
        ${p.truong.map(t => {
          stt++;
          const bb = t.batBuoc ? '<b class="bb" title="Bắt buộc">*</b>' : '';
          const hd = t.huongDan ? `<small class="hd">${esc(t.huongDan)}</small>` : '';
          const vd = t.viDu ? `<p class="vidu"><b>Ví dụ:</b> ${esc(t.viDu)}</p>` : '';
          if (t.loai === 'bang') return `
            <div class="f f-bang" data-wrap="${t.id}"><div class="lbl">${esc(t.nhan)} ${bb}</div>${hd}
              <div class="tblwrap"><table class="nhap" data-bang="${t.id}"><thead><tr>${t.cot.map(c => `<th>${esc(c.nhan)}</th>`).join('')}<th class="xoa"></th></tr></thead><tbody></tbody></table></div>
              <button type="button" class="btn nho" data-act="them-dong" data-b="${t.id}">+ Thêm dòng</button></div>`;
          if (t.loai === 'ty-le') return `
            <div class="f f-tyle" data-wrap="${t.id}"><label class="lbl">${esc(t.nhan)} <i class="tu">(tự tính)</i></label><output data-tl="${t.id}">-</output></div>`;
          const rong = t.loai === 'van-ban';
          return `
            <div class="f ${rong ? 'f-rong' : ''}" data-wrap="${t.id}">
              <label class="lbl" for="f_${t.id}">${esc(t.nhan)} ${bb}</label>${hd}${vd}
              <div class="ctrl">${oNhap(t).replace(/data-f=/, `id="f_${t.id}" data-f=`)}${t.donViTinh ? `<span class="dvt">${esc(t.donViTinh)}</span>` : ''}</div>
            </div>`;
        }).join('')}
        </div>
      </section>`).join('');
    moiTruong(mau).filter(t => t.loai === 'bang').forEach(t => themDong(mau, t.id, el));
  }
  function themDong(mau, bid, el) {
    const t = moiTruong(mau).find(x => x.id === bid);
    $(`table[data-bang="${bid}"] tbody`, el).insertAdjacentHTML('beforeend', dongBang(t));
  }
  const gt = el => el.value;
  function thuThap(mau, el) {
    const o = {};
    moiTruong(mau).forEach(t => {
      if (t.loai === 'ty-le') return;
      if (t.loai === 'bang') {
        const rows = $$(`table[data-bang="${t.id}"] tbody tr`, el).map(tr => {
          const r = {}; let co = false;
          t.cot.forEach(c => { const v = gt($(`[data-c="${c.id}"]`, tr)); if (v !== '') { r[c.id] = c.loai === 'so' ? soHoa(v) : v; co = true; } });
          return co ? r : null;
        }).filter(Boolean);
        if (rows.length) o[t.id] = rows;
        return;
      }
      const f = $(`[data-f="${t.id}"]`, el); if (!f) return;
      const v = gt(f); if (v === '') return;
      o[t.id] = (t.loai === 'so' || t.loai === 'phan-tram') ? soHoa(v) : v;
    });
    return o;
  }
  function dienDuLieu(mau, el, du) {
    du = du || {};
    moiTruong(mau).forEach(t => {
      if (t.loai === 'ty-le') return;
      if (t.loai === 'bang') {
        const tb = $(`table[data-bang="${t.id}"] tbody`, el); tb.innerHTML = '';
        const rows = Array.isArray(du[t.id]) && du[t.id].length ? du[t.id] : [{}];
        rows.forEach(r => { tb.insertAdjacentHTML('beforeend', dongBang(t)); const tr = tb.lastElementChild; t.cot.forEach(c => { const f = $(`[data-c="${c.id}"]`, tr); f.value = r[c.id] ?? ''; }); });
        return;
      }
      const f = $(`[data-f="${t.id}"]`, el); if (f) f.value = du[t.id] ?? '';
    });
    capNhatTyLe(mau, el);
    $$('textarea', el).forEach(gian);
  }
  function capNhatTyLe(mau, el) {
    const du = thuThap(mau, el);
    moiTruong(mau).filter(t => t.loai === 'ty-le').forEach(t => {
      const v = tyLe(du, t), o = $(`[data-tl="${t.id}"]`, el);
      o.textContent = v === null ? '-' : fmtSo(v) + ' %';
      o.classList.toggle('canh-bao', v !== null && v > 100);
      o.title = v !== null && v > 100 ? 'Tỷ lệ vượt 100%: kiểm tra lại tử số và mẫu số' : '';
    });
  }
  const gian = t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };

  /* ---------- kiểm tra hợp lệ ---------- */
  function kiemTra(mau, du) {
    const loi = [];
    moiTruong(mau).forEach(t => {
      const v = du[t.id];
      if (t.batBuoc && (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length))) loi.push({ id: t.id, msg: `Chưa nhập: ${t.nhan}` });
      if (t.loai === 'so' && v !== undefined && v !== null && v < 0) loi.push({ id: t.id, msg: `${t.nhan}: không được âm` });
      if (t.loai === 'phan-tram' && v !== undefined && v !== null && (v < 0 || v > 100)) loi.push({ id: t.id, msg: `${t.nhan}: phải từ 0 đến 100` });
      if (t.loai === 'ty-le') { const r = tyLe(du, t); if (r !== null && r > 100) loi.push({ id: t.id, msg: `${t.nhan} vượt 100%: số "trong đó" lớn hơn tổng số` }); }
    });
    return loi;
  }
  const demDaNhap = (mau, du) => truongNhap(mau).filter(t => { const v = (du || {})[t.id]; return v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length); }).length;

  /* ---------- mã kiểm tra (phát hiện sửa tay tệp, không phải bảo mật) ---------- */
  function bam(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }
  function chuanJSON(v) { if (Array.isArray(v)) return '[' + v.map(chuanJSON).join(',') + ']'; if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + chuanJSON(v[k])).join(',') + '}'; return JSON.stringify(v); }
  const maKiemTra = goi => bam(chuanJSON({ m: goi.mau, k: goi.ky, d: goi.donVi, v: goi.duLieu }));

  /* ---------- đóng gói và đọc tệp báo cáo ---------- */
  function dongGoi(mau, ky, hoSo, du) {
    const goi = {
      ungDung: CH.ungDung, loai: 'bao-cao', ver: VER,
      mau: mau.id, mauPhienBan: mau.phienBan, tenMau: mau.ten,
      ky, kyNhan: kyNhan(ky),
      donVi: hoSo.donVi, tenDonVi: (layDonVi(hoSo.donVi) || {}).ten || '',
      nguoiLap: hoSo.nguoiLap || '', chucVu: hoSo.chucVu || '', dienThoai: hoSo.dienThoai || '',
      nguoiKy: hoSo.nguoiKy || '', chucVuKy: hoSo.chucVuKy || '',
      taoLuc: new Date().toISOString(), duLieu: du
    };
    goi.maKiemTra = maKiemTra(goi);
    return goi;
  }
  function tenTep(goi) {
    const dv = khongDau((layDonVi(goi.donVi) || {}).ten || goi.donVi);
    return `${khongDau(goi.mau)}_${goi.ky}_${dv}.json`;
  }
  function taiXuong(ten, noiDung, kieu) {
    const b = new Blob([noiDung], { type: kieu }); const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = ten; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  const taiJSON = (ten, o) => taiXuong(ten, JSON.stringify(o, null, 1), 'application/json');
  function taiCSV(ten, rows) {
    const c = v => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    taiXuong(ten, '﻿' + rows.map(r => r.map(c).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  }
  function docTep(file) {
    return new Promise(res => { const r = new FileReader(); r.onload = () => { try { res(JSON.parse(r.result)); } catch (e) { res(null); } }; r.onerror = () => res(null); r.readAsText(file); });
  }
  /* trả về {ok, goi, canhBao[]} */
  function xacThuc(goi) {
    if (!goi || goi.ungDung !== CH.ungDung || goi.loai !== 'bao-cao' || typeof goi.duLieu !== 'object') return { ok: false, loi: 'Không phải tệp báo cáo của hệ thống này' };
    const mau = layMau(goi.mau); if (!mau) return { ok: false, loi: `Mẫu "${goi.mau}" không có trong cấu hình hiện tại` };
    const cb = [];
    if (goi.maKiemTra !== maKiemTra(goi)) cb.push('Nội dung tệp đã bị sửa ngoài hệ thống (mã kiểm tra không khớp)');
    if (goi.mauPhienBan !== mau.phienBan) cb.push(`Lập theo mẫu phiên bản ${goi.mauPhienBan}, mẫu hiện hành là ${mau.phienBan}`);
    if (!layDonVi(goi.donVi)) cb.push('Đơn vị không có trong danh sách cấu hình');
    return { ok: true, goi, mau, canhBao: cb };
  }

  /* ---------- văn bản in theo thể thức (NĐ 30/2020/NĐ-CP) ---------- */
  function dauVanBan(tenDonVi, so, ky) {
    const d = new Date();
    return `
    <table class="vb-dau"><tr>
      <td><div>${esc(CH.coQuanCapTren)}</div><div>${esc(CH.coQuan)}</div>${tenDonVi ? `<div class="b">${esc(tenDonVi.toUpperCase())}</div>` : ''}<div class="gach"></div><div class="so">Số: ${esc(so || '      ')}/BC-${esc(ky)}</div></td>
      <td><div class="b">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div><div class="b tn">Độc lập - Tự do - Hạnh phúc</div><div class="gach dai"></div>
        <div class="dd"><i>${esc(CH.diaDanh)}, ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}</i></div></td>
    </tr></table>`;
  }
  function chanVanBan(noiNhan, chucVu, ten) {
    return `
    <table class="vb-chan"><tr>
      <td><div class="b i">Nơi nhận:</div>${noiNhan.map(n => `<div>- ${esc(n)};</div>`).join('').replace(/;<\/div>$/, '.</div>')}</td>
      <td class="ky"><div class="b">${esc((chucVu || '').toUpperCase())}</div><div class="cho-ky"></div><div class="b">${esc(ten || '')}</div></td>
    </tr></table>`;
  }
  function giaTriIn(t, v) {
    if (v === undefined || v === null || v === '') return '<span class="trong">(không có số liệu)</span>';
    if (t.loai === 'so') return fmtSo(v) + (t.donViTinh ? ' ' + esc(t.donViTinh) : '');
    if (t.loai === 'phan-tram') return fmtSo(v) + '%';
    if (t.loai === 'ngay') return fmtNgay(v);
    return esc(v);
  }
  function bangIn(t, rows, themCot) {
    const cot = themCot ? [{ id: '_dv', nhan: 'Đơn vị' }, ...t.cot] : t.cot;
    const tong = t.cot.map(c => c.loai === 'so' ? rows.reduce((s, r) => s + (soHoa(r[c.id]) || 0), 0) : null);
    return `<table class="vb-bang"><thead><tr><th>TT</th>${cot.map(c => `<th>${esc(c.nhan)}</th>`).join('')}</tr></thead><tbody>
      ${rows.map((r, i) => `<tr><td class="c">${i + 1}</td>${cot.map(c => `<td${c.loai === 'so' ? ' class="r"' : ''}>${c.loai === 'so' ? fmtSo(r[c.id]) : c.loai === 'ngay' ? fmtNgay(r[c.id]) : esc(r[c.id] ?? '')}</td>`).join('')}</tr>`).join('')}
      </tbody>${tong.some(x => x !== null) && rows.length > 1 ? `<tfoot><tr><td></td>${themCot ? '<td>Tổng cộng</td>' : ''}${tong.map((x, i) => `<td class="r">${x === null ? (i === 0 && !themCot ? 'Tổng cộng' : '') : fmtSo(x)}</td>`).join('')}</tr></tfoot>` : ''}</table>`;
  }
  function vanBanDonVi(goi) {
    const mau = layMau(goi.mau), du = goi.duLieu, dv = layDonVi(goi.donVi) || { ten: goi.tenDonVi };
    const than = mau.phan.map((p, pi) => {
      let i = 0;
      return `<h3>${LA_MA[pi + 1] || pi + 1}. ${esc(p.tieuDe.toUpperCase())}</h3>` + p.truong.map(t => {
        i++;
        if (t.loai === 'bang') { const r = du[t.id] || []; return r.length ? bangIn(t, r) : `<p>${i}. ${esc(t.nhan)}: <span class="trong">(không có)</span></p>`; }
        if (t.loai === 'van-ban') return `<p>${i}. ${esc(t.nhan)}:</p>${du[t.id] ? String(du[t.id]).split(/\n+/).map(x => `<p class="tl">${esc(x)}</p>`).join('') : '<p class="tl trong">(không có)</p>'}`;
        if (t.loai === 'ty-le') { const v = tyLe(du, t); return `<p>${i}. ${esc(t.nhan)}: <b>${v === null ? '-' : fmtSo(v) + '%'}</b></p>`; }
        return `<p>${i}. ${esc(t.nhan)}: <b>${giaTriIn(t, du[t.id])}</b></p>`;
      }).join('');
    }).join('');
    return `<article class="vb">${dauVanBan(dv.ten, '', mau.kyHieu.replace(/^BC-/, ''))}
      <h1 class="vb-ten">BÁO CÁO</h1><h2 class="vb-tt">${esc(mau.ten)} ${esc(kyNhan(goi.ky))}</h2><div class="gach giua"></div>
      <p class="tl">Thực hiện chế độ báo cáo định kỳ, ${esc(dv.ten)} báo cáo ${esc(mau.ten.charAt(0).toLowerCase() + mau.ten.slice(1))} ${esc(kyNhan(goi.ky))} như sau:</p>
      ${than}
      ${chanVanBan(['UBND phường (để báo cáo)', CH.donViDauMoi + ' (tổng hợp)', 'Lưu: VT'], goi.chucVuKy || 'THỦ TRƯỞNG ĐƠN VỊ', goi.nguoiKy)}
      <p class="vb-lienhe">Người lập: ${esc(goi.nguoiLap)}${goi.chucVu ? ', ' + esc(goi.chucVu) : ''}${goi.dienThoai ? ' - ĐT: ' + esc(goi.dienThoai) : ''}</p>
    </article>`;
  }

  /* ---------- tổng hợp nhiều đơn vị ---------- */
  function tongHop(mau, dsGoi) {
    const kq = { chiTieu: [], chon: [], vanBan: [], bang: [] };
    const tongSo = id => { const v = dsGoi.map(g => soHoa(g.duLieu[id])).filter(x => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
    moiTruong(mau).forEach(t => {
      if (t.loai === 'so' || t.loai === 'phan-tram' || t.loai === 'ty-le') {
        const theoDV = {};
        dsGoi.forEach(g => { theoDV[g.donVi] = t.loai === 'ty-le' ? tyLe(g.duLieu, t) : soHoa(g.duLieu[t.id]); });
        let toan;
        if (t.loai === 'so') toan = tongSo(t.id);
        else if (t.loai === 'phan-tram') { const v = Object.values(theoDV).filter(x => x !== null); toan = v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100) / 100 : null; }
        else { const a = tongSo(t.tu), b = tongSo(t.mau); toan = a !== null && b ? Math.round(a / b * 10000) / 100 : null; }
        kq.chiTieu.push({ t, theoDV, toan });
      } else if (t.loai === 'chon') {
        const dem = {}; t.luaChon.forEach(o => dem[o] = []);
        dsGoi.forEach(g => { const v = g.duLieu[t.id]; if (v) (dem[v] = dem[v] || []).push(g.donVi); });
        kq.chon.push({ t, dem });
      } else if (t.loai === 'van-ban' || t.loai === 'ngay') {
        kq.vanBan.push({ t, ds: dsGoi.filter(g => g.duLieu[t.id]).map(g => ({ dv: g.donVi, v: t.loai === 'ngay' ? fmtNgay(g.duLieu[t.id]) : g.duLieu[t.id] })) });
      } else if (t.loai === 'bang') {
        kq.bang.push({ t, rows: dsGoi.flatMap(g => (g.duLieu[t.id] || []).map(r => ({ ...r, _dv: (layDonVi(g.donVi) || {}).ten || g.donVi }))) });
      }
    });
    return kq;
  }
  function giaTriCT(t, v) { if (v === null || v === undefined) return '-'; return fmtSo(v) + (t.loai === 'so' ? '' : '%'); }
  function vanBanTongHop(mau, ky, dsGoi, hoSo) {
    const kq = tongHop(mau, dsGoi);
    const daNop = dsGoi.map(g => g.donVi), chuaNop = CH.donVi.filter(d => !daNop.includes(d.id));
    const dvCot = CH.donVi.filter(d => daNop.includes(d.id));
    const tenNgan = d => d.ten.replace(/^Phòng /, '').replace(/ phường$/, '');
    let h = `<article class="vb">${dauVanBan(CH.donViDauMoi, '', mau.kyHieu.replace(/^BC-/, ''))}
      <h1 class="vb-ten">BÁO CÁO</h1><h2 class="vb-tt">Tổng hợp ${esc(mau.ten.charAt(0).toLowerCase() + mau.ten.slice(1))} ${esc(kyNhan(ky))}</h2><div class="gach giua"></div>
      <h3>I. TÌNH HÌNH THỰC HIỆN CHẾ ĐỘ BÁO CÁO</h3>
      <p class="tl">Đến thời điểm tổng hợp, có ${dsGoi.length}/${CH.donVi.length} đơn vị gửi báo cáo${dvCot.length ? ' (' + dvCot.map(d => esc(d.ten)).join('; ') + ')' : ''}.${chuaNop.length ? ` Đơn vị chưa gửi báo cáo: ${chuaNop.map(d => esc(d.ten)).join('; ')}.` : ''}</p>`;
    if (kq.chiTieu.length) {
      h += `<h3>II. SỐ LIỆU TỔNG HỢP</h3><table class="vb-bang nho"><thead><tr><th>TT</th><th>Chỉ tiêu</th><th>ĐVT</th>${dvCot.map(d => `<th>${esc(tenNgan(d))}</th>`).join('')}<th>Toàn phường</th></tr></thead><tbody>
        ${kq.chiTieu.map((c, i) => `<tr><td class="c">${i + 1}</td><td>${esc(c.t.nhan)}</td><td class="c">${c.t.loai === 'so' ? esc(c.t.donViTinh || '') : '%'}</td>${dvCot.map(d => `<td class="r">${giaTriCT(c.t, c.theoDV[d.id])}</td>`).join('')}<td class="r b">${giaTriCT(c.t, c.toan)}</td></tr>`).join('')}
        </tbody></table><p class="ghichu"><i>Ghi chú: tỷ lệ "Toàn phường" tính lại từ tổng tử số và tổng mẫu số; chỉ tiêu % do đơn vị tự nhập lấy bình quân.</i></p>`;
    }
    let so = kq.chiTieu.length ? 3 : 2;
    kq.chon.forEach(c => {
      h += `<h3>${LA_MA[so++] || so}. ${esc(c.t.nhan.toUpperCase())}</h3>` + Object.entries(c.dem).filter(([, v]) => v.length).map(([k, v]) => `<p class="tl">- ${esc(k)}: ${v.length} đơn vị (${v.map(id => esc((layDonVi(id) || {}).ten || id)).join('; ')}).</p>`).join('');
    });
    kq.bang.forEach(b => { h += `<h3>${LA_MA[so++] || so}. ${esc(b.t.nhan.toUpperCase())}</h3>` + (b.rows.length ? bangIn(b.t, b.rows, true) : '<p class="tl trong">(không có)</p>'); });
    kq.vanBan.forEach(v => {
      h += `<h3>${LA_MA[so++] || so}. ${esc(v.t.nhan.toUpperCase())}</h3>` + (v.ds.length ? v.ds.map(x => `<p class="tl"><b>- ${esc((layDonVi(x.dv) || {}).ten || x.dv)}:</b> ${esc(x.v).replace(/\n+/g, '<br>')}</p>`).join('') : '<p class="tl trong">(không có)</p>');
    });
    h += chanVanBan(['Thường trực Đảng ủy phường (để báo cáo)', 'Chủ tịch, các PCT UBND phường', 'Các đơn vị thuộc phường', 'Lưu: VT'], hoSo.chucVuKy || 'TRƯỞNG PHÒNG', hoSo.nguoiKy);
    return h + '</article>';
  }

  /* ---------- xuất bản ---------- */
  window.BC = { CH, VER, $, $$, esc, fmtSo, soHoa, fmtNgay, thoiGian, khongDau, ls, layMau, layDonVi, moiTruong, truongNhap,
    kyMa, kyNhan, kyHienTai, kyTach, boChonKy, layHoSo, luuHoSo, tyLe, dungBieuMau, themDong, thuThap, dienDuLieu, capNhatTyLe, gian,
    kiemTra, demDaNhap, dongGoi, tenTep, taiJSON, taiCSV, docTep, xacThuc, vanBanDonVi, tongHop, vanBanTongHop, giaTriCT };
})();
