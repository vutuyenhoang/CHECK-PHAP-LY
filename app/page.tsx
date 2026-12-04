import Link from "next/link";
import { danhSachLinhVuc, lanCapNhatCuoi, vanBanMoi, vanBanVuaHetHieuLuc } from "@/lib/kho";
import { dinhDangNgay, homNay } from "@/lib/hieu-luc";
import { NGUON_CHO_PHEP } from "@/lib/nguon/toan-van";

export const dynamic = "force-dynamic";

const MO_TA_LINH_VUC: Record<string, string> = {
  Thuế: "Quản lý thuế, GTGT, TNDN, TNCN, hóa đơn điện tử",
  "Hải quan": "Thủ tục hải quan, thuế xuất nhập khẩu, xuất xứ",
  "Bản quyền": "Quyền tác giả, quyền liên quan",
  "Sở hữu trí tuệ": "Nhãn hiệu, sáng chế, kiểu dáng công nghiệp",
};

export default function TrangChu() {
  const ngay = homNay();
  const linhVuc = danhSachLinhVuc();
  const moi = vanBanMoi(ngay);
  const het = vanBanVuaHetHieuLuc(ngay);
  const capNhat = lanCapNhatCuoi();

  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <h1>Tra cứu văn bản pháp luật đang áp dụng</h1>
          <p className="muted" style={{ margin: 0, maxWidth: 720, fontSize: 18 }}>
            Luật, nghị định, thông tư và công văn về thuế, hải quan, bản quyền. Mỗi kết quả cho biết văn bản còn hiệu lực hay không tại ngày bạn chọn.
          </p>
          <div className="searchbox">
            <nav className="tabs" aria-label="Chế độ">
              <Link href="/" aria-current="page">Tra cứu văn bản</Link>
              <Link href="/hoi-dap">Hỏi đáp AI</Link>
            </nav>
            <form action="/tra-cuu" method="get" className="row">
              <div className="field grow">
                <label htmlFor="q">Từ khóa, số hiệu hoặc tên văn bản</label>
                <input id="q" name="q" type="search" placeholder="Ví dụ: khấu trừ thuế GTGT không dùng tiền mặt" required />
              </div>
              <div className="field">
                <label htmlFor="ngay">Ngày áp dụng</label>
                <input id="ngay" name="ngay" type="date" defaultValue={ngay} />
              </div>
              <button className="btn" type="submit">Tìm kiếm</button>
            </form>
            <p className="help" style={{ margin: "10px 0 0" }}>
              Ngày áp dụng là ngày giao dịch hoặc sự việc xảy ra. Hệ thống chỉ hiện văn bản đang áp dụng tại ngày đó; bạn có thể xem cả văn bản đã hết hiệu lực trong trang kết quả. Có thể gõ không dấu.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 style={{ marginBottom: 16 }}>Lĩnh vực</h2>
          <div className="grid-cards">
            {linhVuc.map((l) => (
              <Link key={l.linh_vuc} className="card" href={`/tra-cuu?linh_vuc=${encodeURIComponent(l.linh_vuc)}`}>
                <h3>{l.linh_vuc}</h3>
                <div className="small muted">{MO_TA_LINH_VUC[l.linh_vuc] ?? ""}</div>
                <div className="small muted" style={{ marginTop: 6 }}>{l.so_luong} văn bản</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap cols">
          <div>
            <h2 style={{ marginBottom: 8 }}>Văn bản mới có hiệu lực</h2>
            {moi.map((v) => (
              <Link key={v.id} href={`/van-ban/${v.id}`} className="list-row">
                <span className="date" style={{ color: "var(--ok)" }}>{dinhDangNgay(v.ngay_hieu_luc)}</span>
                <span>
                  <strong>{v.loai} {v.so_hieu}</strong>
                  <span className="small muted" style={{ display: "block" }}>{v.ten}</span>
                </span>
              </Link>
            ))}
          </div>
          <div>
            <h2 style={{ marginBottom: 8 }}>Vừa hết hiệu lực</h2>
            {het.length === 0 && <p className="muted">Chưa có văn bản nào hết hiệu lực trong dữ liệu.</p>}
            {het.map((v) => (
              <Link key={v.id} href={`/van-ban/${v.id}`} className="list-row">
                <span className="date muted">{dinhDangNgay(v.ngay_het_hieu_luc)}</span>
                <span>
                  <strong style={{ textDecoration: "line-through", color: "var(--old)" }}>{v.loai} {v.so_hieu}</strong>
                  <span className="small muted" style={{ display: "block" }}>{v.ten}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: "var(--soft)", borderTop: "1px solid var(--line)" }}>
        <div className="wrap section cols" style={{ alignItems: "start" }}>
          <div>
            <h2 style={{ marginBottom: 6 }}>Nguồn dữ liệu chính thống</h2>
            <p className="muted" style={{ margin: 0 }}>
              Cập nhật lần cuối: {capNhat ? new Date(capNhat).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "chưa có dữ liệu"}.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {NGUON_CHO_PHEP.filter((n) => n !== "datafiles.chinhphu.vn").map((n) => (
              <span key={n} className="card small" style={{ padding: "8px 14px", fontWeight: 600 }}>{n}</span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
