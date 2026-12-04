import Link from "next/link";
import { danhSachLinhVuc } from "@/lib/kho";
import { homNay } from "@/lib/hieu-luc";
import { layChuoi, layNgay } from "../ui";
import HoiDapForm from "./hoi-dap-form";

export const dynamic = "force-dynamic";

export default async function HoiDap({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return (
    <main className="wrap">
      <div className="crumbs"><Link href="/">Trang chủ</Link> / Hỏi đáp pháp luật</div>
      <h1 style={{ marginTop: 12, fontSize: 30 }}>Hỏi đáp pháp luật có trích dẫn</h1>
      <p className="muted" style={{ marginTop: 6, maxWidth: 760 }}>
        Mô tả tình huống hoặc nghiệp vụ. AI chỉ được kết luận dựa trên các điều khoản đang áp dụng tại ngày bạn chọn, và mỗi ý đều dẫn tới điều khoản cụ thể.
      </p>
      <HoiDapForm
        ngayMacDinh={layNgay(sp.ngay, homNay())}
        cauHoiMacDinh={layChuoi(sp.q) ?? ""}
        linhVucMacDinh={layChuoi(sp.linh_vuc) ?? ""}
        linhVuc={danhSachLinhVuc().map((l) => l.linh_vuc)}
      />
    </main>
  );
}
