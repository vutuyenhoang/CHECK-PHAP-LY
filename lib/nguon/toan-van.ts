import { db as dbMacDinh } from "../db";
import { layVanBan, luuDieuKhoan } from "../kho";
import { htmlThanhVanBan, tachDieu } from "../tach-dieu";

/**
 * Chiến lược lưu trữ lai: chỉ mục văn bản được đồng bộ trước, toàn văn chỉ tải khi có người mở
 * văn bản lần đầu, sau đó lưu vào cơ sở dữ liệu để dùng lại.
 *
 * Chỉ tải từ các tên miền nhà nước trong danh sách dưới đây.
 */
export const NGUON_CHO_PHEP = [
  "vbpl.vn",
  "congbao.chinhphu.vn",
  "chinhphu.vn",
  "datafiles.chinhphu.vn",
  "gdt.gov.vn",
  "customs.gov.vn",
  "cov.gov.vn",
  "ipvietnam.gov.vn",
];

export function laNguonChoPhep(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    return NGUON_CHO_PHEP.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

export type KetQuaTaiToanVan = "da_co" | "da_tai" | "khong_co_nguon" | "loi";

export async function damBaoToanVan(vanBanId: string, d = dbMacDinh()): Promise<KetQuaTaiToanVan> {
  const vb = layVanBan(vanBanId, d);
  if (!vb) return "loi";
  if (vb.da_co_toan_van) return "da_co";
  if (!vb.nguon_url || !laNguonChoPhep(vb.nguon_url)) return "khong_co_nguon";
  try {
    const res = await fetch(vb.nguon_url, {
      headers: { "User-Agent": "CheckPhapLy/0.1 (tra cuu van ban phap luat)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return "loi";
    const dieu = tachDieu(htmlThanhVanBan(await res.text()));
    if (dieu.length < 1) return "loi";
    luuDieuKhoan(vanBanId, dieu, d);
    d.prepare("UPDATE van_ban SET da_co_toan_van = 1, noi_dung_tom_tat = 0, cap_nhat_luc = ? WHERE id = ?").run(
      new Date().toISOString(),
      vanBanId,
    );
    return "da_tai";
  } catch {
    return "loi";
  }
}
