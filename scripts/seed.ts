import fs from "node:fs";
import path from "node:path";
import { nhapDanhSach } from "../lib/nhap-lieu";

const file = path.join(process.cwd(), "data", "van-ban-mau.json");
const { daNhap, loi } = nhapDanhSach(JSON.parse(fs.readFileSync(file, "utf8")));
console.log(`Đã nhập ${daNhap} văn bản mẫu.`);
if (loi.length) {
  console.error(loi.join("\n"));
  process.exit(1);
}
