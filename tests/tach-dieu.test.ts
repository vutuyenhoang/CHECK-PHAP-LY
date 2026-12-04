import { describe, expect, it } from "vitest";
import { htmlThanhVanBan, tachDieu } from "../lib/tach-dieu";

const MAU = `QUỐC HỘI
Căn cứ Hiến pháp...
Chương I
QUY ĐỊNH CHUNG
Điều 1. Phạm vi điều chỉnh
Luật này quy định về thuế giá trị gia tăng.
Điều 2. Đối tượng áp dụng
1. Người nộp thuế.
2. Cơ quan quản lý thuế.
Chương II
CĂN CỨ TÍNH THUẾ
Điều 12a. Điều bổ sung
Nội dung bổ sung.`;

describe("tachDieu", () => {
  it("tách đúng số điều, bỏ phần căn cứ và tiêu đề chương", () => {
    const ds = tachDieu(MAU);
    expect(ds.map((d) => d.so_dieu)).toEqual(["1", "2", "12a"]);
    expect(ds[0].tieu_de).toBe("Điều 1. Phạm vi điều chỉnh");
    expect(ds[1].noi_dung).toBe("1. Người nộp thuế.\n2. Cơ quan quản lý thuế.");
    expect(ds[1].noi_dung).not.toContain("Chương");
  });
  it("đọc được HTML", () => {
    const ds = tachDieu(htmlThanhVanBan("<p>Điều 1. A</p><p>Nội dung &amp; chi tiết</p><script>x()</script>"));
    expect(ds).toEqual([{ so_dieu: "1", tieu_de: "Điều 1. A", noi_dung: "Nội dung & chi tiết" }]);
  });
});
