import { describe, expect, it } from "vitest";
import { dangApDung, khoangCuaDieuKhoan, laNgayHopLe, ngayCuoiHieuLuc, tinhTrangTai } from "../lib/hieu-luc";

const luat = { ngay_hieu_luc: "2025-07-01", ngay_het_hieu_luc: "2026-07-01" };

describe("tinhTrangTai", () => {
  it("chưa có hiệu lực trước ngày hiệu lực", () => expect(tinhTrangTai(luat, "2025-06-30")).toBe("chua_hieu_luc"));
  it("có hiệu lực đúng ngày hiệu lực", () => expect(tinhTrangTai(luat, "2025-07-01")).toBe("con_hieu_luc"));
  it("còn hiệu lực ngày cuối", () => expect(tinhTrangTai(luat, "2026-06-30")).toBe("con_hieu_luc"));
  it("hết hiệu lực từ ngày hết hiệu lực", () => expect(tinhTrangTai(luat, "2026-07-01")).toBe("het_hieu_luc"));
  it("hết hiệu lực một phần vẫn được áp dụng", () => {
    const vb = { ngay_hieu_luc: "2015-01-01", ngay_het_hieu_luc: null, het_hieu_luc_mot_phan: 1 };
    expect(tinhTrangTai(vb, "2026-01-01")).toBe("het_hieu_luc_mot_phan");
    expect(dangApDung(vb, "2026-01-01")).toBe(true);
  });
});

describe("điều khoản có hiệu lực riêng", () => {
  it("ưu tiên khoảng hiệu lực của điều khoản", () => {
    const k = khoangCuaDieuKhoan(luat, { hieu_luc_tu: null, hieu_luc_den: "2025-12-31" });
    expect(dangApDung(k, "2026-01-15")).toBe(false);
    expect(dangApDung(k, "2025-08-01")).toBe(true);
  });
});

describe("tiện ích ngày", () => {
  it("kiểm tra ngày hợp lệ", () => {
    expect(laNgayHopLe("2026-02-28")).toBe(true);
    expect(laNgayHopLe("2026-02-30")).toBe(false);
    expect(laNgayHopLe("04/12/2026")).toBe(false);
  });
  it("ngày cuối còn hiệu lực", () => expect(ngayCuoiHieuLuc("2026-07-01")).toBe("2026-06-30"));
});
