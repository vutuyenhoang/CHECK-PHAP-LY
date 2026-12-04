import { z } from "zod";
import type Database from "better-sqlite3";
import { laNgayHopLe } from "./hieu-luc";
import { luuVanBan, type VanBanNhap } from "./kho";

const Ngay = z.string().refine(laNgayHopLe, "Ngày phải có dạng YYYY-MM-DD");

export const VanBanNhapSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, "id chỉ gồm chữ thường không dấu, số và dấu gạch ngang"),
    so_hieu: z.string().min(1),
    loai: z.string().min(1),
    ten: z.string().min(1),
    co_quan: z.string().nullish(),
    linh_vuc: z.string().min(1),
    ngay_ban_hanh: Ngay.nullish(),
    ngay_hieu_luc: Ngay,
    ngay_het_hieu_luc: Ngay.nullish(),
    het_hieu_luc_mot_phan: z.boolean().optional(),
    la_cong_van: z.boolean().optional(),
    ghi_chu: z.string().nullish(),
    nguon: z.string().min(1),
    nguon_url: z.string().url().nullish(),
    noi_dung_tom_tat: z.boolean().optional(),
    dieu_khoan: z
      .array(
        z.object({
          so_dieu: z.string().nullish(),
          tieu_de: z.string().min(1),
          noi_dung: z.string().min(1),
          hieu_luc_tu: Ngay.nullish(),
          hieu_luc_den: Ngay.nullish(),
        }),
      )
      .optional(),
    quan_he: z
      .array(z.object({ den_van_ban: z.string().min(1), loai: z.enum(["thay_the", "sua_doi", "huong_dan"]) }))
      .optional(),
  })
  .refine((v) => !v.ngay_het_hieu_luc || v.ngay_het_hieu_luc > v.ngay_hieu_luc, {
    message: "ngay_het_hieu_luc phải sau ngay_hieu_luc",
  });

/** Kiểm tra và nhập danh sách văn bản. Trả về số văn bản đã nhập và lỗi của từng bản ghi hỏng. */
export function nhapDanhSach(duLieu: unknown, d?: Database.Database): { daNhap: number; loi: string[] } {
  const ds = z.array(z.unknown()).parse(duLieu);
  const loi: string[] = [];
  let daNhap = 0;
  ds.forEach((raw, i) => {
    const kq = VanBanNhapSchema.safeParse(raw);
    if (!kq.success) {
      loi.push(`Bản ghi ${i + 1}: ${kq.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
      return;
    }
    luuVanBan(kq.data as VanBanNhap, d);
    daNhap++;
  });
  return { daNhap, loi };
}
