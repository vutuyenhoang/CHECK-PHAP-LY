import { NextResponse } from "next/server";
import { z } from "zod";
import { hoiDap, LoiHoiDap } from "@/lib/hoi-dap";
import { homNay, laNgayHopLe } from "@/lib/hieu-luc";

export const runtime = "nodejs";
export const maxDuration = 120;

const YeuCau = z.object({
  cau_hoi: z.string().trim().min(5, "Câu hỏi quá ngắn").max(4000, "Câu hỏi quá dài (tối đa 4.000 ký tự)"),
  ngay: z.string().refine(laNgayHopLe).optional(),
  linh_vuc: z.string().max(100).optional(),
});

export async function POST(req: Request) {
  const body = YeuCau.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ loi: body.error.issues[0]?.message ?? "Yêu cầu không hợp lệ" }, { status: 400 });
  }
  try {
    const kq = await hoiDap(body.data.cau_hoi, body.data.ngay ?? homNay(), body.data.linh_vuc || undefined);
    return NextResponse.json(kq);
  } catch (e) {
    if (e instanceof LoiHoiDap) {
      const status = e.ma === "khong_co_can_cu" ? 404 : e.ma === "cau_hinh" ? 503 : 502;
      return NextResponse.json({ loi: e.message, ma: e.ma }, { status });
    }
    console.error(e);
    return NextResponse.json({ loi: "Lỗi hệ thống, vui lòng thử lại." }, { status: 500 });
  }
}
