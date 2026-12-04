"use client";

import Link from "next/link";
import { useState } from "react";
import type { KetQuaHoiDap } from "@/lib/hoi-dap";

const MUC_DO: Record<KetQuaHoiDap["muc_do"], { nhan: string; lop: string }> = {
  phu_hop: { nhan: "Phù hợp", lop: "con_hieu_luc" },
  co_rui_ro: { nhan: "Có rủi ro", lop: "chua_hieu_luc" },
  khong_phu_hop: { nhan: "Không phù hợp", lop: "khong_phu_hop" },
  chua_du_can_cu: { nhan: "Chưa đủ căn cứ", lop: "het_hieu_luc" },
};

const GOI_Y = [
  "Mua vật tư 15 triệu đồng, có hóa đơn GTGT nhưng trả tiền mặt. Có được khấu trừ thuế GTGT đầu vào không?",
  "Công ty có doanh thu năm 2,5 tỷ đồng áp dụng thuế suất thuế TNDN bao nhiêu?",
  "Nhập khẩu nguyên liệu để gia công hàng xuất khẩu có phải nộp thuế nhập khẩu không?",
];

function dd(s: string) {
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}

export default function HoiDapForm(props: { ngayMacDinh: string; cauHoiMacDinh: string; linhVucMacDinh: string; linhVuc: string[] }) {
  const [cauHoi, setCauHoi] = useState(props.cauHoiMacDinh);
  const [ngay, setNgay] = useState(props.ngayMacDinh);
  const [linhVuc, setLinhVuc] = useState(props.linhVucMacDinh);
  const [dangHoi, setDangHoi] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [kq, setKq] = useState<{ cauHoi: string; data: KetQuaHoiDap } | null>(null);

  async function gui(e?: React.FormEvent) {
    e?.preventDefault();
    if (cauHoi.trim().length < 5) {
      setLoi("Hãy mô tả tình huống cụ thể hơn.");
      return;
    }
    setDangHoi(true);
    setLoi(null);
    try {
      const res = await fetch("/api/hoi-dap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cau_hoi: cauHoi, ngay, linh_vuc: linhVuc || undefined }),
      });
      const data = await res.json();
      if (!res.ok) setLoi(data.loi ?? "Không trả lời được, vui lòng thử lại.");
      else setKq({ cauHoi, data });
    } catch {
      setLoi("Mất kết nối, vui lòng thử lại.");
    } finally {
      setDangHoi(false);
    }
  }

  const md = kq ? MUC_DO[kq.data.muc_do] : null;

  return (
    <div className="layout" style={{ paddingTop: 20 }}>
      <section className="main" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <form onSubmit={gui} className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="field">
            <label htmlFor="cau-hoi">Tình huống hoặc câu hỏi</label>
            <textarea id="cau-hoi" rows={4} value={cauHoi} onChange={(e) => setCauHoi(e.target.value)} placeholder="Ví dụ: Công ty mua hàng 15 triệu, trả tiền mặt, có được khấu trừ thuế GTGT không?" />
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="ngay-ap-dung">Ngày áp dụng</label>
              <input id="ngay-ap-dung" type="date" value={ngay} onChange={(e) => e.target.value && setNgay(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="linh-vuc">Lĩnh vực</label>
              <select id="linh-vuc" value={linhVuc} onChange={(e) => setLinhVuc(e.target.value)}>
                <option value="">Tất cả</option>
                {props.linhVuc.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <button className="btn" type="submit" disabled={dangHoi}>{dangHoi ? "Đang phân tích…" : "Hỏi"}</button>
          </div>
          <span className="help">Ngày áp dụng là ngày giao dịch xảy ra. Văn bản hết hiệu lực trước ngày này sẽ không được dùng làm căn cứ.</span>
        </form>

        {!kq && !dangHoi && (
          <div>
            <div className="small muted" style={{ marginBottom: 8 }}>Thử một tình huống mẫu:</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {GOI_Y.map((g) => <button key={g} type="button" className="chip" onClick={() => setCauHoi(g)}>{g}</button>)}
            </div>
          </div>
        )}

        {loi && <p className="error" role="alert">{loi}</p>}

        {kq && md && (
          <article className="answer" aria-live="polite">
            <div className="small muted">Câu hỏi: {kq.cauHoi}</div>
            <div>
              <h3>Kết luận</h3>
              <span className={`badge ${md.lop}`} style={md.lop === "khong_phu_hop" ? { background: "var(--red)", color: "#fff" } : undefined}>{md.nhan}</span>
              <p className="verdict" style={{ margin: "10px 0 0" }}>{kq.data.ket_luan}</p>
            </div>
            <div>
              <h3>Căn cứ</h3>
              <ol style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 14 }}>
                {kq.data.can_cu.map((c, i) => (
                  <li key={i}>
                    {c.nhan_dinh}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                      {c.trich_dan.length ? (
                        c.trich_dan.map((t) => (
                          <Link key={t.id} className="cite" href={`/van-ban/${t.van_ban_id}?ngay=${kq.data.ngay}#${encodeURIComponent(t.id)}`}>
                            {t.loai_van_ban} {t.so_hieu}, {t.tieu_de.split(".")[0]} ↗
                          </Link>
                        ))
                      ) : (
                        <span className="badge chua_hieu_luc">Không có trích dẫn hợp lệ, cần kiểm tra lại</span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            {kq.data.can_lam_ro.length > 0 && (
              <div className="notice">
                <strong>Cần làm rõ thêm</strong>
                <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>{kq.data.can_lam_ro.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
            <p className="tiny muted" style={{ margin: 0 }}>
              Đã xét {kq.data.dieu_khoan_da_xem} điều khoản đang áp dụng tại {dd(kq.data.ngay)}.
              {kq.data.trich_dan_bi_loai > 0 ? ` Đã loại ${kq.data.trich_dan_bi_loai} trích dẫn không có trong dữ liệu.` : " Mọi trích dẫn đã được đối chiếu với dữ liệu."}
            </p>
          </article>
        )}
      </section>

      <aside className="aside">
        <div className="panel">
          <strong>Cách hệ thống trả lời</strong>
          <ol className="small" style={{ margin: "8px 0 0", paddingLeft: 18 }}>
            <li>Tìm các điều khoản liên quan tới câu hỏi.</li>
            <li>Chỉ giữ điều khoản đang áp dụng tại ngày đã chọn.</li>
            <li>AI phân tích và phải dẫn đúng điều khoản.</li>
            <li>Hệ thống kiểm tra lại từng trích dẫn trước khi hiển thị.</li>
          </ol>
        </div>
        <p className="tiny muted">Kết quả chỉ để tham khảo, không thay thế ý kiến luật sư hoặc cơ quan thuế, hải quan.</p>
      </aside>
    </div>
  );
}
