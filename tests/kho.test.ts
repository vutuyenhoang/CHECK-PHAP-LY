import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import { moDb } from "../lib/db";
import { layCanCu, layQuanHe, timKiem, truyVanFts } from "../lib/kho";
import { nhapDanhSach } from "../lib/nhap-lieu";
import { kiemTraTrichDan } from "../lib/hoi-dap";

let d: Database.Database;
beforeAll(() => {
  d = moDb(":memory:");
  const { daNhap, loi } = nhapDanhSach(JSON.parse(fs.readFileSync(path.join(__dirname, "../data/van-ban-mau.json"), "utf8")), d);
  expect(loi).toEqual([]);
  expect(daNhap).toBe(12);
});

describe("tìm kiếm", () => {
  it("tìm được khi gõ không dấu", () => {
    const kq = timKiem({ tuKhoa: "khau tru thue khong dung tien mat", ngay: "2026-12-04", chiDangApDung: true }, d);
    expect(kq.map((k) => k.van_ban.so_hieu)).toContain("48/2024/QH15");
  });
  it("ẩn văn bản hết hiệu lực theo ngày áp dụng", () => {
    const nay = timKiem({ tuKhoa: "khấu trừ", ngay: "2026-12-04", chiDangApDung: true }, d).map((k) => k.van_ban.so_hieu);
    const xua = timKiem({ tuKhoa: "khấu trừ", ngay: "2024-05-01", chiDangApDung: true }, d).map((k) => k.van_ban.so_hieu);
    expect(nay).not.toContain("13/2008/QH12");
    expect(xua).toContain("13/2008/QH12");
    expect(xua).not.toContain("48/2024/QH15");
  });
  it("truy vấn FTS an toàn với ký tự đặc biệt", () => {
    expect(truyVanFts('thuế" OR *')).toBe('"thuế" AND "or"');
    expect(truyVanFts("?!")).toBeNull();
  });
});

describe("căn cứ cho AI", () => {
  it("chỉ gồm điều khoản đang áp dụng tại ngày đã chọn", () => {
    const cc = layCanCu("khấu trừ thuế GTGT đầu vào trả tiền mặt", "2025-08-10", "Thuế", 24, d);
    expect(cc.length).toBeGreaterThan(0);
    expect(cc.every((c) => c.so_hieu !== "13/2008/QH12")).toBe(true);
    expect(cc.some((c) => c.so_hieu === "48/2024/QH15")).toBe(true);
  });
  it("loại trích dẫn AI bịa ra", () => {
    const cc = layCanCu("thuế suất thuế thu nhập doanh nghiệp", "2026-03-01", "Thuế", 24, d);
    const kq = kiemTraTrichDan(
      { muc_do: "phu_hop", ket_luan: "x", can_cu: [{ nhan_dinh: "y", trich_dan: [cc[0].id, "luat-gia:d1"] }], can_lam_ro: [] },
      cc,
      "2026-03-01",
    );
    expect(kq.can_cu[0].trich_dan.map((t) => t.id)).toEqual([cc[0].id]);
    expect(kq.trich_dan_bi_loai).toBe(1);
  });
});

describe("quan hệ văn bản", () => {
  it("hiện hai chiều thay thế", () => {
    const q = layQuanHe("luat-13-2008-qh12", d);
    expect(q).toEqual([expect.objectContaining({ loai: "thay_the", chieu: "den", ma: "luat-48-2024-qh15" })]);
  });
});
