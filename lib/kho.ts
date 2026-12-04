import type Database from "better-sqlite3";
import { db as dbMacDinh } from "./db";
import { dangApDung, khoangCuaDieuKhoan, tinhTrangTai, type TinhTrang } from "./hieu-luc";

export interface VanBan {
  id: string;
  so_hieu: string;
  loai: string;
  ten: string;
  co_quan: string | null;
  linh_vuc: string;
  ngay_ban_hanh: string | null;
  ngay_hieu_luc: string;
  ngay_het_hieu_luc: string | null;
  het_hieu_luc_mot_phan: number;
  la_cong_van: number;
  ghi_chu: string | null;
  nguon: string;
  nguon_url: string | null;
  noi_dung_tom_tat: number;
  da_co_toan_van: number;
  cap_nhat_luc: string;
}

export interface DieuKhoan {
  id: string;
  van_ban_id: string;
  thu_tu: number;
  so_dieu: string | null;
  tieu_de: string;
  noi_dung: string;
  hieu_luc_tu: string | null;
  hieu_luc_den: string | null;
}

export interface QuanHe {
  tu_van_ban: string;
  den_van_ban: string;
  loai: LoaiQuanHe;
}

export type LoaiQuanHe = "thay_the" | "sua_doi" | "huong_dan";

/** Dữ liệu nhập một văn bản (từ tệp JSON nhập liệu hoặc bộ thu thập). */
export interface VanBanNhap extends Omit<VanBan, "het_hieu_luc_mot_phan" | "la_cong_van" | "noi_dung_tom_tat" | "da_co_toan_van" | "cap_nhat_luc" | "co_quan" | "ngay_ban_hanh" | "ngay_het_hieu_luc" | "ghi_chu" | "nguon_url"> {
  co_quan?: string | null;
  ngay_ban_hanh?: string | null;
  ngay_het_hieu_luc?: string | null;
  het_hieu_luc_mot_phan?: boolean;
  la_cong_van?: boolean;
  ghi_chu?: string | null;
  nguon_url?: string | null;
  noi_dung_tom_tat?: boolean;
  dieu_khoan?: { so_dieu?: string | null; tieu_de: string; noi_dung: string; hieu_luc_tu?: string | null; hieu_luc_den?: string | null }[];
  quan_he?: { den_van_ban: string; loai: LoaiQuanHe }[];
}

export function luuVanBan(v: VanBanNhap, d: Database.Database = dbMacDinh()): void {
  const tx = d.transaction(() => {
    d.prepare(
      `INSERT INTO van_ban (id, so_hieu, loai, ten, co_quan, linh_vuc, ngay_ban_hanh, ngay_hieu_luc, ngay_het_hieu_luc,
        het_hieu_luc_mot_phan, la_cong_van, ghi_chu, nguon, nguon_url, noi_dung_tom_tat, da_co_toan_van, cap_nhat_luc)
       VALUES (@id, @so_hieu, @loai, @ten, @co_quan, @linh_vuc, @ngay_ban_hanh, @ngay_hieu_luc, @ngay_het_hieu_luc,
        @het_hieu_luc_mot_phan, @la_cong_van, @ghi_chu, @nguon, @nguon_url, @noi_dung_tom_tat, @da_co_toan_van, @cap_nhat_luc)
       ON CONFLICT(id) DO UPDATE SET so_hieu=excluded.so_hieu, loai=excluded.loai, ten=excluded.ten, co_quan=excluded.co_quan,
        linh_vuc=excluded.linh_vuc, ngay_ban_hanh=excluded.ngay_ban_hanh, ngay_hieu_luc=excluded.ngay_hieu_luc,
        ngay_het_hieu_luc=excluded.ngay_het_hieu_luc, het_hieu_luc_mot_phan=excluded.het_hieu_luc_mot_phan,
        la_cong_van=excluded.la_cong_van, ghi_chu=excluded.ghi_chu, nguon=excluded.nguon, nguon_url=excluded.nguon_url,
        noi_dung_tom_tat=excluded.noi_dung_tom_tat,
        da_co_toan_van=MAX(van_ban.da_co_toan_van, excluded.da_co_toan_van), cap_nhat_luc=excluded.cap_nhat_luc`,
    ).run({
      id: v.id,
      so_hieu: v.so_hieu,
      loai: v.loai,
      ten: v.ten,
      co_quan: v.co_quan ?? null,
      linh_vuc: v.linh_vuc,
      ngay_ban_hanh: v.ngay_ban_hanh ?? null,
      ngay_hieu_luc: v.ngay_hieu_luc,
      ngay_het_hieu_luc: v.ngay_het_hieu_luc ?? null,
      het_hieu_luc_mot_phan: v.het_hieu_luc_mot_phan ? 1 : 0,
      la_cong_van: v.la_cong_van ? 1 : 0,
      ghi_chu: v.ghi_chu ?? null,
      nguon: v.nguon,
      nguon_url: v.nguon_url ?? null,
      noi_dung_tom_tat: v.noi_dung_tom_tat ? 1 : 0,
      da_co_toan_van: v.dieu_khoan?.length && !v.noi_dung_tom_tat ? 1 : 0,
      cap_nhat_luc: new Date().toISOString(),
    });
    if (v.dieu_khoan) luuDieuKhoan(v.id, v.dieu_khoan, d);
    if (v.quan_he) {
      d.prepare("DELETE FROM quan_he WHERE tu_van_ban = ?").run(v.id);
      const ins = d.prepare("INSERT OR IGNORE INTO quan_he (tu_van_ban, den_van_ban, loai) VALUES (?, ?, ?)");
      for (const q of v.quan_he) ins.run(v.id, q.den_van_ban, q.loai);
    }
  });
  tx();
}

export function luuDieuKhoan(
  vanBanId: string,
  ds: NonNullable<VanBanNhap["dieu_khoan"]>,
  d: Database.Database = dbMacDinh(),
): void {
  const vb = d.prepare("SELECT ten, so_hieu FROM van_ban WHERE id = ?").get(vanBanId) as { ten: string; so_hieu: string };
  d.prepare("DELETE FROM dieu_khoan_fts WHERE dieu_khoan_id IN (SELECT id FROM dieu_khoan WHERE van_ban_id = ?)").run(vanBanId);
  d.prepare("DELETE FROM dieu_khoan WHERE van_ban_id = ?").run(vanBanId);
  const ins = d.prepare(
    `INSERT INTO dieu_khoan (id, van_ban_id, thu_tu, so_dieu, tieu_de, noi_dung, hieu_luc_tu, hieu_luc_den)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insFts = d.prepare(
    "INSERT INTO dieu_khoan_fts (tieu_de, noi_dung, ten_van_ban, so_hieu, dieu_khoan_id) VALUES (?, ?, ?, ?, ?)",
  );
  ds.forEach((dk, i) => {
    const id = `${vanBanId}:${dk.so_dieu ? `d${dk.so_dieu}` : i + 1}`;
    ins.run(id, vanBanId, i + 1, dk.so_dieu ?? null, dk.tieu_de, dk.noi_dung, dk.hieu_luc_tu ?? null, dk.hieu_luc_den ?? null);
    insFts.run(dk.tieu_de, dk.noi_dung, vb.ten, vb.so_hieu, id);
  });
}

export function layVanBan(id: string, d: Database.Database = dbMacDinh()): VanBan | undefined {
  return d.prepare("SELECT * FROM van_ban WHERE id = ?").get(id) as VanBan | undefined;
}

export function layDieuKhoan(vanBanId: string, d: Database.Database = dbMacDinh()): DieuKhoan[] {
  return d.prepare("SELECT * FROM dieu_khoan WHERE van_ban_id = ? ORDER BY thu_tu").all(vanBanId) as DieuKhoan[];
}

export interface QuanHeHienThi {
  loai: LoaiQuanHe;
  chieu: "di" | "den";
  van_ban: Pick<VanBan, "id" | "so_hieu" | "ten" | "loai"> | null;
  ma: string;
}

/** Quan hệ hai chiều: văn bản này thay thế/sửa đổi/hướng dẫn văn bản nào, và bị văn bản nào tác động. */
export function layQuanHe(id: string, d: Database.Database = dbMacDinh()): QuanHeHienThi[] {
  const di = d.prepare("SELECT * FROM quan_he WHERE tu_van_ban = ?").all(id) as QuanHe[];
  const den = d.prepare("SELECT * FROM quan_he WHERE den_van_ban = ?").all(id) as QuanHe[];
  const tom = (vid: string) =>
    (d.prepare("SELECT id, so_hieu, ten, loai FROM van_ban WHERE id = ?").get(vid) as QuanHeHienThi["van_ban"]) ?? null;
  return [
    ...di.map((q) => ({ loai: q.loai, chieu: "di" as const, van_ban: tom(q.den_van_ban), ma: q.den_van_ban })),
    ...den.map((q) => ({ loai: q.loai, chieu: "den" as const, van_ban: tom(q.tu_van_ban), ma: q.tu_van_ban })),
  ];
}

export interface BoLoc {
  tuKhoa?: string;
  ngay: string;
  chiDangApDung?: boolean;
  linhVuc?: string;
  loai?: string;
}

export interface KetQuaTimKiem {
  van_ban: VanBan;
  tinh_trang: TinhTrang;
  dieu_khop: { id: string; tieu_de: string; trich_doan: string } | null;
}

/** Chuyển câu người dùng nhập thành truy vấn FTS5 an toàn (OR giữa các từ, bỏ ký tự đặc biệt). */
export function truyVanFts(cau: string, kieu: "AND" | "OR" = "AND"): string | null {
  const tu = cau
    .toLowerCase()
    .normalize("NFC")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length >= 2 && !TU_DUNG.has(t));
  if (!tu.length) return null;
  return [...new Set(tu)].map((t) => `"${t}"`).join(` ${kieu} `);
}

const TU_DUNG = new Set([
  "có", "không", "được", "và", "là", "của", "cho", "các", "những", "thì", "khi", "nào", "gì", "này", "đó", "với",
  "về", "theo", "trong", "một", "bao", "nhiêu", "phải", "hay", "hoặc", "để", "tôi", "công", "ty", "ra", "vào", "đã",
  "sẽ", "bị", "như", "thế", "từ", "đến", "nếu", "mà", "ạ", "nhé", "sao",
]);

export function timKiem(b: BoLoc, d: Database.Database = dbMacDinh()): KetQuaTimKiem[] {
  const dieuKien: string[] = [];
  const thamSo: Record<string, string> = {};
  if (b.linhVuc) {
    dieuKien.push("v.linh_vuc = @linhVuc");
    thamSo.linhVuc = b.linhVuc;
  }
  if (b.loai) {
    dieuKien.push("v.loai = @loai");
    thamSo.loai = b.loai;
  }
  const where = dieuKien.length ? `AND ${dieuKien.join(" AND ")}` : "";

  let hang: (VanBan & { dk_id: string | null; dk_tieu_de: string | null; trich: string | null })[];
  const fts = b.tuKhoa ? truyVanFts(b.tuKhoa, "AND") ?? null : null;
  const chay = (q: string) =>
    d
      .prepare(
        `SELECT v.*, f.dieu_khoan_id AS dk_id, f.tieu_de AS dk_tieu_de,
                snippet(dieu_khoan_fts, 1, '[[', ']]', '…', 28) AS trich, bm25(dieu_khoan_fts) AS diem
         FROM dieu_khoan_fts f JOIN dieu_khoan k ON k.id = f.dieu_khoan_id JOIN van_ban v ON v.id = k.van_ban_id
         WHERE dieu_khoan_fts MATCH @q ${where}
         ORDER BY diem LIMIT 200`,
      )
      .all({ ...thamSo, q }) as typeof hang;
  if (fts) {
    hang = chay(fts);
    if (!hang.length) hang = chay(truyVanFts(b.tuKhoa!, "OR")!);
  } else if (b.tuKhoa) {
    hang = [];
  } else {
    hang = d
      .prepare(
        `SELECT v.*, NULL AS dk_id, NULL AS dk_tieu_de, NULL AS trich FROM van_ban v WHERE 1=1 ${where}
         ORDER BY v.ngay_hieu_luc DESC`,
      )
      .all(thamSo) as typeof hang;
  }

  const daCo = new Set<string>();
  const kq: KetQuaTimKiem[] = [];
  for (const h of hang) {
    if (daCo.has(h.id)) continue;
    const tinhTrang = tinhTrangTai(h, b.ngay);
    if (b.chiDangApDung && !dangApDung(h, b.ngay)) continue;
    daCo.add(h.id);
    const { dk_id, dk_tieu_de, trich, ...vb } = h;
    kq.push({
      van_ban: vb as VanBan,
      tinh_trang: tinhTrang,
      dieu_khop: dk_id ? { id: dk_id, tieu_de: dk_tieu_de ?? "", trich_doan: trich ?? "" } : null,
    });
  }
  return kq;
}

/** Đếm văn bản bị ẩn vì hết hiệu lực / chưa hiệu lực (để gợi ý người dùng mở bộ lọc). */
export function demBiAn(b: BoLoc, d: Database.Database = dbMacDinh()): KetQuaTimKiem[] {
  return timKiem({ ...b, chiDangApDung: false }, d).filter((k) => !dangApDung(k.van_ban, b.ngay));
}

export interface DieuKhoanCanCu {
  id: string;
  van_ban_id: string;
  so_hieu: string;
  loai_van_ban: string;
  ten_van_ban: string;
  tieu_de: string;
  noi_dung: string;
  la_cong_van: boolean;
  noi_dung_tom_tat: boolean;
  hieu_luc_tu: string;
}

/**
 * Lấy các điều khoản liên quan tới câu hỏi và đang áp dụng tại ngày đã chọn.
 * Chỉ những điều khoản này được đưa cho AI làm căn cứ.
 */
export function layCanCu(
  cauHoi: string,
  ngay: string,
  linhVuc: string | undefined,
  gioiHan = 24,
  d: Database.Database = dbMacDinh(),
): DieuKhoanCanCu[] {
  const q = truyVanFts(cauHoi, "OR");
  const loc = linhVuc ? "AND v.linh_vuc = @linhVuc" : "";
  const hang = (
    q
      ? d
          .prepare(
            `SELECT k.*, v.so_hieu, v.loai AS loai_van_ban, v.ten AS ten_van_ban, v.ngay_hieu_luc, v.ngay_het_hieu_luc,
                    v.het_hieu_luc_mot_phan, v.la_cong_van, v.noi_dung_tom_tat
             FROM dieu_khoan_fts f JOIN dieu_khoan k ON k.id = f.dieu_khoan_id JOIN van_ban v ON v.id = k.van_ban_id
             WHERE dieu_khoan_fts MATCH @q ${loc} ORDER BY bm25(dieu_khoan_fts) LIMIT 200`,
          )
          .all({ q, ...(linhVuc ? { linhVuc } : {}) })
      : []
  ) as (DieuKhoan & {
    so_hieu: string;
    loai_van_ban: string;
    ten_van_ban: string;
    ngay_hieu_luc: string;
    ngay_het_hieu_luc: string | null;
    het_hieu_luc_mot_phan: number;
    la_cong_van: number;
    noi_dung_tom_tat: number;
  })[];

  return hang
    .filter((h) => dangApDung(khoangCuaDieuKhoan(h, h), ngay))
    .slice(0, gioiHan)
    .map((h) => ({
      id: h.id,
      van_ban_id: h.van_ban_id,
      so_hieu: h.so_hieu,
      loai_van_ban: h.loai_van_ban,
      ten_van_ban: h.ten_van_ban,
      tieu_de: h.tieu_de,
      noi_dung: h.noi_dung,
      la_cong_van: !!h.la_cong_van,
      noi_dung_tom_tat: !!h.noi_dung_tom_tat,
      hieu_luc_tu: khoangCuaDieuKhoan(h, h).ngay_hieu_luc,
    }));
}

export function vanBanMoi(ngay: string, gioiHan = 5, d: Database.Database = dbMacDinh()): VanBan[] {
  return d
    .prepare("SELECT * FROM van_ban WHERE ngay_hieu_luc <= ? ORDER BY ngay_hieu_luc DESC LIMIT ?")
    .all(ngay, gioiHan) as VanBan[];
}

export function vanBanVuaHetHieuLuc(ngay: string, gioiHan = 5, d: Database.Database = dbMacDinh()): VanBan[] {
  return d
    .prepare(
      "SELECT * FROM van_ban WHERE ngay_het_hieu_luc IS NOT NULL AND ngay_het_hieu_luc <= ? ORDER BY ngay_het_hieu_luc DESC LIMIT ?",
    )
    .all(ngay, gioiHan) as VanBan[];
}

export function danhSachLinhVuc(d: Database.Database = dbMacDinh()): { linh_vuc: string; so_luong: number }[] {
  return d.prepare("SELECT linh_vuc, COUNT(*) AS so_luong FROM van_ban GROUP BY linh_vuc ORDER BY linh_vuc").all() as {
    linh_vuc: string;
    so_luong: number;
  }[];
}

export function lanCapNhatCuoi(d: Database.Database = dbMacDinh()): string | null {
  const r = d.prepare("SELECT MAX(cap_nhat_luc) AS t FROM van_ban").get() as { t: string | null };
  return r.t;
}
