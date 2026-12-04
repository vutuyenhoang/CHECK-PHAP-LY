import Anthropic, { APIError, AuthenticationError, CredentialsError, RateLimitError } from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { layCanCu, type DieuKhoanCanCu } from "./kho";
import { dinhDangNgay } from "./hieu-luc";

export const MO_HINH = "claude-opus-5-5";

const TraLoiSchema = z.object({
  muc_do: z.enum(["phu_hop", "co_rui_ro", "khong_phu_hop", "chua_du_can_cu"]),
  ket_luan: z.string(),
  can_cu: z.array(
    z.object({
      nhan_dinh: z.string(),
      trich_dan: z.array(z.string()),
    }),
  ),
  can_lam_ro: z.array(z.string()),
});

export type TraLoiAI = z.infer<typeof TraLoiSchema>;

export interface KetQuaHoiDap {
  muc_do: TraLoiAI["muc_do"];
  ket_luan: string;
  can_cu: { nhan_dinh: string; trich_dan: DieuKhoanCanCu[] }[];
  can_lam_ro: string[];
  dieu_khoan_da_xem: number;
  trich_dan_bi_loai: number;
  ngay: string;
}

const HUONG_DAN = `Bạn là trợ lý tra cứu pháp luật Việt Nam cho doanh nghiệp và kế toán.
Quy tắc bắt buộc:
- Chỉ kết luận dựa trên các ĐIỀU KHOẢN được cung cấp trong tin nhắn. Tất cả đều đang áp dụng tại ngày áp dụng đã nêu. Không dùng hiểu biết bên ngoài để đưa ra kết luận, không nêu số hiệu văn bản không có trong danh sách.
- Mỗi nhận định trong "can_cu" phải có ít nhất một id điều khoản trong "trich_dan", lấy đúng id trong danh sách.
- Công văn chỉ là hướng dẫn tham khảo, không phải văn bản quy phạm pháp luật; nói rõ điều đó nếu dựa vào công văn.
- Nếu điều khoản không đủ để kết luận, dùng muc_do "chua_du_can_cu" và nêu thông tin còn thiếu trong "can_lam_ro".
- Viết tiếng Việt rõ ràng, ngắn gọn. "ket_luan" tối đa 2 câu.`;

function khoiDieuKhoan(ds: DieuKhoanCanCu[]): string {
  return ds
    .map(
      (d) =>
        `<dieu_khoan id="${d.id}" van_ban="${d.loai_van_ban} ${d.so_hieu}" ten="${d.ten_van_ban}" ap_dung_tu="${d.hieu_luc_tu}"${
          d.la_cong_van ? ' loai="cong_van_tham_khao"' : ""
        }>\n${d.tieu_de}\n${d.noi_dung}\n</dieu_khoan>`,
    )
    .join("\n");
}

export class LoiHoiDap extends Error {
  constructor(
    message: string,
    public ma: "khong_co_can_cu" | "tu_choi" | "loi_ai" | "cau_hinh",
  ) {
    super(message);
  }
}

let client: Anthropic | null = null;
function layClient(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

export async function hoiDap(cauHoi: string, ngay: string, linhVuc?: string): Promise<KetQuaHoiDap> {
  const canCu = layCanCu(cauHoi, ngay, linhVuc);
  if (!canCu.length) {
    throw new LoiHoiDap(
      `Không tìm thấy điều khoản nào đang áp dụng tại ${dinhDangNgay(ngay)} liên quan tới câu hỏi. Hãy thử diễn đạt khác hoặc bỏ bộ lọc lĩnh vực.`,
      "khong_co_can_cu",
    );
  }

  let phanHoi;
  try {
    phanHoi = await layClient().messages.parse({
      model: MO_HINH,
      max_tokens: 16000,
      output_config: { effort: "medium", format: zodOutputFormat(TraLoiSchema) },
      system: HUONG_DAN,
      messages: [
        {
          role: "user",
          content: `Ngày áp dụng: ${dinhDangNgay(ngay)}\n\n<cac_dieu_khoan>\n${khoiDieuKhoan(canCu)}\n</cac_dieu_khoan>\n\n<cau_hoi>\n${cauHoi}\n</cau_hoi>`,
        },
      ],
    });
  } catch (e) {
    if (e instanceof AuthenticationError || e instanceof CredentialsError) {
      throw new LoiHoiDap("Chưa cấu hình khóa API Claude (ANTHROPIC_API_KEY).", "cau_hinh");
    }
    if (e instanceof RateLimitError) {
      throw new LoiHoiDap("Hệ thống AI đang quá tải, vui lòng thử lại sau ít phút.", "loi_ai");
    }
    if (e instanceof APIError) {
      throw new LoiHoiDap(`Lỗi khi gọi AI (${e.status ?? "kết nối"}).`, "loi_ai");
    }
    throw e;
  }

  if (phanHoi.stop_reason === "refusal") {
    throw new LoiHoiDap("AI từ chối trả lời câu hỏi này.", "tu_choi");
  }
  const tl = phanHoi.parsed_output;
  if (!tl) throw new LoiHoiDap("AI trả về kết quả không đúng định dạng, vui lòng thử lại.", "loi_ai");
  return kiemTraTrichDan(tl, canCu, ngay);
}

/** Loại mọi trích dẫn không nằm trong tập điều khoản đang áp dụng đã đưa cho AI. */
export function kiemTraTrichDan(tl: TraLoiAI, canCu: DieuKhoanCanCu[], ngay: string): KetQuaHoiDap {
  const theoId = new Map(canCu.map((c) => [c.id, c]));
  let biLoai = 0;
  const can_cu = tl.can_cu.map((c) => {
    const trich = [...new Set(c.trich_dan)].flatMap((id) => {
      const dk = theoId.get(id);
      if (!dk) biLoai++;
      return dk ? [dk] : [];
    });
    return { nhan_dinh: c.nhan_dinh, trich_dan: trich };
  });
  return {
    muc_do: tl.muc_do,
    ket_luan: tl.ket_luan,
    can_cu,
    can_lam_ro: tl.can_lam_ro,
    dieu_khoan_da_xem: canCu.length,
    trich_dan_bi_loai: biLoai,
    ngay,
  };
}
