import Link from "next/link";
import { notFound } from "next/navigation";
import { layDieuKhoan, layQuanHe, layVanBan } from "@/lib/kho";
import { dangApDung, dinhDangNgay, homNay, khoangCuaDieuKhoan, ngayCuoiHieuLuc, tinhTrangTai } from "@/lib/hieu-luc";
import { damBaoToanVan } from "@/lib/nguon/toan-van";
import { LOAI_QUAN_HE, NhanTinhTrang, layNgay } from "../../ui";

export const dynamic = "force-dynamic";

export default async function ChiTietVanBan({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const ngay = layNgay((await searchParams).ngay, homNay());
  if (!layVanBan(id)) notFound();
  const taiToanVan = await damBaoToanVan(id);
  const vb = layVanBan(id)!;
  const dieu = layDieuKhoan(id);
  const quanHe = layQuanHe(id);
  const tt = tinhTrangTai(vb, ngay);
  const apDung = dangApDung(vb, ngay);
  const thayThe = quanHe.find((q) => q.loai === "thay_the" && q.chieu === "den");

  return (
    <main className="wrap">
      <div className="crumbs">
        <Link href="/">Trang chủ</Link> / <Link href={`/tra-cuu?linh_vuc=${encodeURIComponent(vb.linh_vuc)}&ngay=${ngay}`}>{vb.linh_vuc}</Link> / {vb.so_hieu}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 16 }}>
        <NhanTinhTrang t={tt} kem={`tại ${dinhDangNgay(ngay)}`} />
        <span className="small muted">Nguồn: {vb.nguon} · Cập nhật {new Date(vb.cap_nhat_luc).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</span>
      </div>
      <h1 style={{ marginTop: 10 }}>{vb.ten}</h1>
      <dl className="meta-grid" style={{ marginTop: 18 }}>
        {[
          ["Số hiệu", vb.so_hieu],
          ["Loại văn bản", vb.loai],
          ["Cơ quan ban hành", vb.co_quan ?? "—"],
          ["Ngày ban hành", dinhDangNgay(vb.ngay_ban_hanh)],
          ["Ngày có hiệu lực", dinhDangNgay(vb.ngay_hieu_luc)],
          ["Hết hiệu lực", vb.ngay_het_hieu_luc ? `từ ${dinhDangNgay(vb.ngay_het_hieu_luc)}` : "Chưa"],
        ].map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>

      <div className="layout">
        <nav className="sidebar toc" aria-label="Mục lục">
          <strong>Mục lục</strong>
          <div>
            {dieu.map((d) => <a key={d.id} href={`#${encodeURIComponent(d.id)}`}>{d.tieu_de}</a>)}
          </div>
        </nav>

        <section className="main">
          {vb.noi_dung_tom_tat ? (
            <p className="notice">
              Đang hiển thị bản tóm tắt điều khoản.{" "}
              {taiToanVan === "khong_co_nguon" ? "Chưa có đường dẫn toàn văn từ nguồn chính thống." : taiToanVan === "loi" ? "Chưa tải được toàn văn từ nguồn, sẽ thử lại lần sau." : ""}
              {vb.nguon_url && <> <a href={vb.nguon_url} target="_blank" rel="noreferrer">Xem bản gốc</a></>}
            </p>
          ) : null}
          {vb.la_cong_van ? <p className="notice">Công văn là văn bản hướng dẫn, không phải văn bản quy phạm pháp luật. Chỉ dùng để tham khảo.</p> : null}
          {dieu.map((d) => {
            const dkApDung = dangApDung(khoangCuaDieuKhoan(vb, d), ngay);
            return (
              <article key={d.id} id={d.id} className="article" style={dkApDung ? undefined : { opacity: 0.6 }}>
                <h2 style={{ fontSize: 19 }}>{d.tieu_de}</h2>
                {!dkApDung && apDung && <p className="small" style={{ color: "var(--warn)" }}>Điều này không áp dụng tại {dinhDangNgay(ngay)}.</p>}
                <p>{d.noi_dung}</p>
              </article>
            );
          })}
          <div className="panel" style={{ marginTop: 24 }}>
            <form action="/hoi-dap" method="get" className="row">
              <input type="hidden" name="ngay" value={ngay} />
              <input type="hidden" name="linh_vuc" value={vb.linh_vuc} />
              <div className="field grow">
                <label htmlFor="q">Hỏi nhanh về văn bản này</label>
                <input id="q" name="q" placeholder={`Ví dụ: tình huống của tôi có đúng ${vb.so_hieu} không?`} required />
              </div>
              <button className="btn" type="submit">Hỏi AI</button>
            </form>
          </div>
        </section>

        <aside className="aside">
          {apDung ? (
            <div className="panel ok">
              <strong>Văn bản này đang được áp dụng</strong>
              <p className="small" style={{ margin: "6px 0 0" }}>Tại {dinhDangNgay(ngay)}. {vb.ghi_chu ?? ""}</p>
            </div>
          ) : (
            <div className="panel old">
              <strong>{tt === "chua_hieu_luc" ? `Chưa có hiệu lực, áp dụng từ ${dinhDangNgay(vb.ngay_hieu_luc)}` : "Văn bản đã hết hiệu lực"}</strong>
              {vb.ngay_het_hieu_luc && <p className="small" style={{ margin: "6px 0 0" }}>Áp dụng đến hết {dinhDangNgay(ngayCuoiHieuLuc(vb.ngay_het_hieu_luc))}.</p>}
              {thayThe?.van_ban && (
                <p className="small" style={{ margin: "6px 0 0" }}>
                  Thay bằng <Link href={`/van-ban/${thayThe.van_ban.id}?ngay=${ngay}`}>{thayThe.van_ban.loai} {thayThe.van_ban.so_hieu}</Link>
                </p>
              )}
            </div>
          )}
          <div className="panel">
            <strong>Quan hệ văn bản</strong>
            {quanHe.length === 0 && <p className="small muted" style={{ margin: "6px 0 0" }}>Chưa có dữ liệu quan hệ.</p>}
            {quanHe.map((q, i) => (
              <div key={i} style={{ paddingTop: 10, marginTop: 10, borderTop: "1px solid var(--line)" }}>
                <div className="tiny muted">{LOAI_QUAN_HE[q.loai]?.[q.chieu] ?? q.loai}</div>
                {q.van_ban ? (
                  <Link href={`/van-ban/${q.van_ban.id}?ngay=${ngay}`} style={{ fontWeight: 600 }}>{q.van_ban.loai} {q.van_ban.so_hieu}</Link>
                ) : (
                  <span>{q.ma}</span>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
