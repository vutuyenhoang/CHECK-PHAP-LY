import { NHAN_TINH_TRANG, laNgayHopLe, type TinhTrang } from "@/lib/hieu-luc";

const BIEU_TUONG: Record<TinhTrang, string> = {
  con_hieu_luc: "M5 12.5l4.5 4.5L19 7.5",
  het_hieu_luc_mot_phan: "M12 7v6M12 16.5v.5",
  chua_hieu_luc: "M12 7v5l3 2",
  het_hieu_luc: "M7 7l10 10M17 7L7 17",
};

export function NhanTinhTrang({ t, kem }: { t: TinhTrang; kem?: string }) {
  return (
    <span className={`badge ${t}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <path d={BIEU_TUONG[t]} />
      </svg>
      {NHAN_TINH_TRANG[t]}
      {kem ? ` ${kem}` : ""}
    </span>
  );
}

/** Hiển thị đoạn trích có đánh dấu [[...]] từ FTS5 snippet() thành <mark>, không dùng HTML thô. */
export function TrichDoan({ text }: { text: string }) {
  const parts = text.split(/(\[\[.*?\]\])/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("[[") && p.endsWith("]]") ? <mark key={i}>{p.slice(2, -2)}</mark> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

export const LOAI_QUAN_HE: Record<string, { di: string; den: string }> = {
  thay_the: { di: "Thay thế", den: "Bị thay thế bởi" },
  sua_doi: { di: "Sửa đổi, bổ sung", den: "Được sửa đổi, bổ sung bởi" },
  huong_dan: { di: "Hướng dẫn", den: "Được hướng dẫn bởi" },
};

export function layNgay(v: string | string[] | undefined, macDinh: string): string {
  const s = Array.isArray(v) ? v[0] : v;
  return s && laNgayHopLe(s) ? s : macDinh;
}

export function layChuoi(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s?.trim() || undefined;
}
