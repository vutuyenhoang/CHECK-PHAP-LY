/** Tình trạng hiệu lực của văn bản hoặc điều khoản tại một ngày áp dụng. */
export type TinhTrang = "chua_hieu_luc" | "con_hieu_luc" | "het_hieu_luc_mot_phan" | "het_hieu_luc";

export const NHAN_TINH_TRANG: Record<TinhTrang, string> = {
  chua_hieu_luc: "Chưa có hiệu lực",
  con_hieu_luc: "Đang áp dụng",
  het_hieu_luc_mot_phan: "Hết hiệu lực một phần",
  het_hieu_luc: "Hết hiệu lực",
};

export interface KhoangHieuLuc {
  ngay_hieu_luc: string; // YYYY-MM-DD, ngày bắt đầu có hiệu lực
  ngay_het_hieu_luc: string | null; // YYYY-MM-DD, ngày đầu tiên KHÔNG còn hiệu lực
  het_hieu_luc_mot_phan?: number | boolean;
}

const NGAY = /^\d{4}-\d{2}-\d{2}$/;

export function laNgayHopLe(s: string): boolean {
  if (!NGAY.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Ngày hôm nay theo giờ Việt Nam (UTC+7), dạng YYYY-MM-DD. */
export function homNay(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

export function tinhTrangTai(vb: KhoangHieuLuc, ngay: string): TinhTrang {
  if (ngay < vb.ngay_hieu_luc) return "chua_hieu_luc";
  if (vb.ngay_het_hieu_luc && ngay >= vb.ngay_het_hieu_luc) return "het_hieu_luc";
  return vb.het_hieu_luc_mot_phan ? "het_hieu_luc_mot_phan" : "con_hieu_luc";
}

/** Văn bản (hoặc điều khoản) có được dùng làm căn cứ tại ngày này không. */
export function dangApDung(vb: KhoangHieuLuc, ngay: string): boolean {
  const t = tinhTrangTai(vb, ngay);
  return t === "con_hieu_luc" || t === "het_hieu_luc_mot_phan";
}

/** Điều khoản có khoảng hiệu lực riêng (do sửa đổi) thì ưu tiên khoảng đó, nếu không dùng của văn bản. */
export function khoangCuaDieuKhoan(
  vb: KhoangHieuLuc,
  dk: { hieu_luc_tu: string | null; hieu_luc_den: string | null },
): KhoangHieuLuc {
  return {
    ngay_hieu_luc: dk.hieu_luc_tu ?? vb.ngay_hieu_luc,
    ngay_het_hieu_luc: dk.hieu_luc_den ?? vb.ngay_het_hieu_luc,
  };
}

export function dinhDangNgay(s: string | null | undefined): string {
  if (!s) return "—";
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}

/** Ngày cuối cùng còn hiệu lực (ngày trước ngày hết hiệu lực). */
export function ngayCuoiHieuLuc(ngayHet: string): string {
  const d = new Date(`${ngayHet}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
