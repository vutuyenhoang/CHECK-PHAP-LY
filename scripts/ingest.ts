/**
 * Nhập chỉ mục văn bản từ các tệp JSON trong một thư mục (mặc định: data/nhap/).
 * Mỗi tệp là một mảng văn bản theo định dạng VanBanNhapSchema (xem lib/nhap-lieu.ts).
 *
 * Cách dùng: npm run ingest -- <thư mục>
 */
import fs from "node:fs";
import path from "node:path";
import { nhapDanhSach } from "../lib/nhap-lieu";

const dir = process.argv[2] ?? path.join(process.cwd(), "data", "nhap");
if (!fs.existsSync(dir)) {
  console.error(`Không tìm thấy thư mục ${dir}`);
  process.exit(1);
}
let tong = 0;
let coLoi = false;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  const { daNhap, loi } = nhapDanhSach(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
  tong += daNhap;
  console.log(`${f}: nhập ${daNhap} văn bản${loi.length ? `, ${loi.length} lỗi` : ""}`);
  for (const l of loi) console.error(`  ${l}`);
  if (loi.length) coLoi = true;
}
console.log(`Tổng cộng: ${tong} văn bản.`);
if (coLoi) process.exit(1);
