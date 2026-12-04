export interface DieuTach {
  so_dieu: string;
  tieu_de: string;
  noi_dung: string;
}

/**
 * Tách toàn văn một văn bản quy phạm pháp luật thành các Điều.
 * Nhận dạng dòng bắt đầu bằng "Điều <số>." (có thể kèm chữ cái, ví dụ "Điều 12a.").
 * Phần trước Điều đầu tiên (căn cứ ban hành) bị bỏ qua.
 */
export function tachDieu(toanVan: string): DieuTach[] {
  const text = toanVan.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ");
  const re = /^\s*Điều\s+(\d+[a-zđ]?)\s*\.\s*(.*)$/gimu;
  const moc: { idx: number; so: string; tieuDe: string; hetDong: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    moc.push({ idx: m.index, so: m[1], tieuDe: m[2].trim(), hetDong: m.index + m[0].length });
  }
  return moc.map((cur, i) => {
    const end = i + 1 < moc.length ? moc[i + 1].idx : text.length;
    const dong: string[] = [];
    let sauTieuDeChuong = false;
    for (const l of text.slice(cur.hetDong, end).split("\n").map((x) => x.trim())) {
      if (!l) continue;
      if (/^(Chương|Mục)\s+[IVXLC\d]+/u.test(l)) {
        sauTieuDeChuong = true;
        continue;
      }
      // Tên chương/mục viết hoa ngay sau dòng "Chương ..." không thuộc nội dung điều
      if (sauTieuDeChuong && l === l.toUpperCase() && /\p{L}/u.test(l)) continue;
      sauTieuDeChuong = false;
      dong.push(l);
    }
    const noiDung = dong.join("\n");
    return { so_dieu: cur.so, tieu_de: `Điều ${cur.so}. ${cur.tieuDe}`.trim(), noi_dung: noiDung };
  });
}

/** Chuyển HTML thô thành văn bản thuần, giữ xuống dòng giữa các khối. */
export function htmlThanhVanBan(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n");
}
