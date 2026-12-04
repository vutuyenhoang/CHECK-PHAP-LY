import Link from "next/link";
import { danhSachLinhVuc, demBiAn, timKiem } from "@/lib/kho";
import { dinhDangNgay, homNay } from "@/lib/hieu-luc";
import { NhanTinhTrang, TrichDoan, layChuoi, layNgay } from "../ui";

export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

const LOAI = ["Luật", "Nghị định", "Thông tư", "Quyết định", "Công văn"];

export default async function TraCuu({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const ngay = layNgay(sp.ngay, homNay());
  const tuKhoa = layChuoi(sp.q);
  const linhVuc = layChuoi(sp.linh_vuc);
  const loai = layChuoi(sp.loai);
  const tatCa = layChuoi(sp.tat_ca) === "1";
  const boLoc = { tuKhoa, ngay, linhVuc, loai, chiDangApDung: !tatCa };
  const ketQua = timKiem(boLoc);
  const biAn = tatCa ? [] : demBiAn(boLoc);
  const linhVucDs = danhSachLinhVuc();
  const linkTatCa = new URLSearchParams({ ...(tuKhoa ? { q: tuKhoa } : {}), ngay, ...(linhVuc ? { linh_vuc: linhVuc } : {}), ...(loai ? { loai } : {}), tat_ca: "1" });

  return (
    <main className="wrap">
      <div className="crumbs"><Link href="/">Trang chủ</Link> / Tra cứu văn bản</div>
      <form method="get" className="row" style={{ marginTop: 14 }}>
        <div className="field grow">
          <label htmlFor="q" className="sr">Từ khóa</label>
          <input id="q" name="q" type="search" defaultValue={tuKhoa} placeholder="Từ khóa, số hiệu hoặc tên văn bản" />
        </div>
        <input type="hidden" name="ngay" value={ngay} />
        {linhVuc && <input type="hidden" name="linh_vuc" value={linhVuc} />}
        <button className="btn" type="submit">Tìm</button>
        <Link className="btn btn-ghost" href={`/hoi-dap?ngay=${ngay}${tuKhoa ? `&q=${encodeURIComponent(tuKhoa)}` : ""}`}>Hỏi AI về câu này</Link>
      </form>

      <div className="layout">
        <form method="get" className="sidebar" aria-label="Bộ lọc">
          {tuKhoa && <input type="hidden" name="q" value={tuKhoa} />}
          <div className="panel">
            <div className="field">
              <label htmlFor="ngay">Ngày áp dụng</label>
              <input id="ngay" name="ngay" type="date" defaultValue={ngay} />
              <span className="help">Ngày giao dịch hoặc sự việc xảy ra.</span>
            </div>
          </div>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 700, marginBottom: 6 }}>Hiệu lực</legend>
            <label style={{ display: "flex", gap: 8, fontWeight: 400 }}><input type="radio" name="tat_ca" value="" defaultChecked={!tatCa} style={{ minHeight: 0 }} /> Chỉ văn bản đang áp dụng</label>
            <label style={{ display: "flex", gap: 8, fontWeight: 400 }}><input type="radio" name="tat_ca" value="1" defaultChecked={tatCa} style={{ minHeight: 0 }} /> Tất cả, kể cả đã hết hiệu lực</label>
          </fieldset>
          <div className="field">
            <label htmlFor="linh_vuc">Lĩnh vực</label>
            <select id="linh_vuc" name="linh_vuc" defaultValue={linhVuc ?? ""}>
              <option value="">Tất cả lĩnh vực</option>
              {linhVucDs.map((l) => <option key={l.linh_vuc}>{l.linh_vuc}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="loai">Loại văn bản</label>
            <select id="loai" name="loai" defaultValue={loai ?? ""}>
              <option value="">Tất cả loại</option>
              {LOAI.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <button className="btn btn-ghost" type="submit">Áp dụng bộ lọc</button>
        </form>

        <section className="main" aria-live="polite">
          <h1 style={{ fontSize: 26, paddingBottom: 12, borderBottom: "2px solid var(--ink)" }}>
            {ketQua.length} văn bản {tatCa ? "" : "đang áp dụng "}tại {dinhDangNgay(ngay)}
          </h1>
          {ketQua.length === 0 && (
            <p className="muted">Không có kết quả. Thử từ khóa ngắn hơn, bỏ bộ lọc lĩnh vực, hoặc đổi ngày áp dụng.</p>
          )}
          {ketQua.map(({ van_ban: v, tinh_trang, dieu_khop }) => (
            <article key={v.id} className="result">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <NhanTinhTrang t={tinh_trang} />
                <span className="small muted">{v.loai} · {v.co_quan ?? "—"} · Hiệu lực từ {dinhDangNgay(v.ngay_hieu_luc)}</span>
              </div>
              <h2 style={{ fontSize: 20, marginTop: 8 }}>
                <Link href={`/van-ban/${v.id}?ngay=${ngay}`} style={{ textDecoration: "none" }}>{v.loai} {v.so_hieu}: {v.ten}</Link>
              </h2>
              {dieu_khop && (
                <div className="match">
                  <strong>{dieu_khop.tieu_de}</strong>
                  <div><TrichDoan text={dieu_khop.trich_doan} /></div>
                </div>
              )}
              <div className="actions">
                <Link className="btn btn-ghost" href={`/van-ban/${v.id}?ngay=${ngay}${dieu_khop ? `#${encodeURIComponent(dieu_khop.id)}` : ""}`}>Xem điều khoản</Link>
                <Link className="btn btn-ghost" href={`/hoi-dap?ngay=${ngay}&linh_vuc=${encodeURIComponent(v.linh_vuc)}${tuKhoa ? `&q=${encodeURIComponent(tuKhoa)}` : ""}`}>Hỏi AI về điều này</Link>
              </div>
            </article>
          ))}
          {biAn.length > 0 && (
            <p className="notice" style={{ marginTop: 16 }}>
              Đã ẩn {biAn.length} văn bản không áp dụng tại {dinhDangNgay(ngay)} ({biAn.map((b) => b.van_ban.so_hieu).join(", ")}).{" "}
              <Link href={`/tra-cuu?${linkTatCa}`}>Hiện cả văn bản đã hết hiệu lực</Link>
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
