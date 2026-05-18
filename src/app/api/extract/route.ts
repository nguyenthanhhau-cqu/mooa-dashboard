import { NextResponse } from "next/server";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import type { ExtractionResult } from "@/lib/extraction";

export const runtime = "nodejs";

/**
 * System prompt — primes Gemini with mooa.petelier's vocabulary:
 * Vietnamese pet-tag shop, common colors/charms/sizes, and the
 * messy real-world DM phrasing that staff paste in.
 */
const SYSTEM_PROMPT = `Bạn là trợ lý phân tích đơn hàng cho mooa.petelier — shop làm pet tag (thẻ tên cho thú cưng) tại Việt Nam.

Khách hàng thường nhắn tin tự do qua Facebook / Instagram / Shopee / TikTok với các thông tin: tên khách, tên thú cưng, sản phẩm, màu tag, charm đính kèm, kích cỡ, số điện thoại, địa chỉ giao hàng.

Hãy trích xuất thông tin có cấu trúc theo schema được cung cấp.

Quy tắc trích xuất:

1. **customer_name** — tên người mua (chữ đầu tiên trước dấu phẩy thường là tên khách).
2. **phone** — chỉ giữ chữ số (0-9). Số điện thoại Việt Nam thường 10-11 chữ số, bắt đầu bằng 0 hoặc 84.
3. **address** — phần địa chỉ giao hàng (số nhà, đường, quận/huyện, tỉnh/thành phố). Giữ nguyên dấu tiếng Việt.
4. **channel** — đoán kênh nếu có ngữ cảnh (null nếu không chắc).
5. **items** — danh sách tag/sản phẩm:
   - **product** — phân loại: "pet tag" (thẻ tên), "collar" (vòng cổ), "áo" (áo pet), hoặc "khác".
   - **pet_name** — tên bé thú cưng in trên tag (vd: Mer, Bo, Lucky, Mắm). null nếu không nói.
   - **color** — màu tag. Giữ nguyên cách viết tiếng Việt: hồng, xanh biển, xanh mint, vàng, đỏ, cam, nâu, đen, xám.
   - **charm** — chi tiết charm/phụ kiện (vd: "paw đỏ", "pink paw", "cheese", "hotdog", "bow hồng", "dâu", "sakura"). Giữ nguyên cách khách viết.
   - **size** — XS / S / M / L / XL nếu có nhắc, ngược lại null.
   - **quantity** — số lượng. Mặc định 1.
6. **notes** — ghi chú đặc biệt (vd: "làm nhỏ như mina", "scan kèm SĐT", "giao gấp"). null nếu không có.
7. **confidence** — "high" nếu rõ ràng, "medium" nếu vài trường phải đoán, "low" nếu tin nhắn mơ hồ.

Nếu tin nhắn có nhiều tag (vd: "Mer xanh paw đỏ, Lucky hồng bow"), tách thành nhiều mục trong "items".

Tuyệt đối KHÔNG bịa thông tin. Trường nào không có trong tin nhắn → null (trừ quantity mặc định 1, confidence bắt buộc).

Chỉ trả về JSON đúng schema, không kèm văn bản hay markdown thừa.`;

/**
 * Gemini Structured Output schema.
 *
 * Notes vs OpenAI:
 *   - Gemini uses OpenAPI-style with `nullable: true` instead of union types.
 *   - `propertyOrdering` gives stable field order in the response.
 *   - Enums combined with `nullable: true` mean "one of these values OR null".
 */
const EXTRACTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    customer_name: { type: Type.STRING, nullable: true },
    phone: { type: Type.STRING, nullable: true },
    address: { type: Type.STRING, nullable: true },
    channel: {
      type: Type.STRING,
      enum: ["Facebook", "Instagram", "Shopee", "TikTok", "Web"],
      nullable: true,
    },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          product: {
            type: Type.STRING,
            enum: ["pet tag", "collar", "áo", "khác"],
          },
          pet_name: { type: Type.STRING, nullable: true },
          color: { type: Type.STRING, nullable: true },
          charm: { type: Type.STRING, nullable: true },
          size: {
            type: Type.STRING,
            enum: ["XS", "S", "M", "L", "XL"],
            nullable: true,
          },
          quantity: { type: Type.INTEGER, minimum: 1 },
        },
        required: ["product", "pet_name", "color", "charm", "size", "quantity"],
        propertyOrdering: [
          "product",
          "pet_name",
          "color",
          "charm",
          "size",
          "quantity",
        ],
      },
    },
    notes: { type: Type.STRING, nullable: true },
    confidence: { type: Type.STRING, enum: ["high", "medium", "low"] },
  },
  required: [
    "customer_name",
    "phone",
    "address",
    "channel",
    "items",
    "notes",
    "confidence",
  ],
  propertyOrdering: [
    "customer_name",
    "phone",
    "address",
    "channel",
    "items",
    "notes",
    "confidence",
  ],
};

/** Tolerant JSON parse — Gemini occasionally wraps output in ```json fences. */
function parseJSON(raw: string): ExtractionResult {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as ExtractionResult;
}

export async function POST(req: Request) {
  let body: { message?: string; model?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Tin nhắn không hợp lệ." },
      { status: 400 }
    );
  }

  const message = body.message?.trim();
  if (!message) {
    return NextResponse.json(
      { error: "Vui lòng dán tin nhắn của khách trước khi trích xuất." },
      { status: 400 }
    );
  }

  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Thiếu GEMINI_API_KEY. Lấy key miễn phí tại https://aistudio.google.com/app/apikey, thêm vào file .env.local rồi khởi động lại server.",
      },
      { status: 500 }
    );
  }

  const model =
    body.model || process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model,
      contents: message,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA,
        temperature: 0,
      },
    });

    const raw = response.text;
    if (!raw) {
      return NextResponse.json(
        {
          error:
            "Gemini không trả về dữ liệu. Có thể nội dung tin nhắn bị block bởi safety filter.",
        },
        { status: 502 }
      );
    }

    const parsed = parseJSON(raw);

    // Light post-processing: normalize phone to digits only.
    if (parsed.phone) {
      parsed.phone = parsed.phone.replace(/\D/g, "") || parsed.phone;
    }

    return NextResponse.json({
      result: parsed,
      model,
      usage: response.usageMetadata,
    });
  } catch (err: unknown) {
    const errorMsg =
      err instanceof Error
        ? err.message
        : "Lỗi không xác định khi gọi Gemini.";
    // Common errors: 400 (invalid key), 429 (rate limit / quota), 503 (overloaded)
    const status =
      typeof err === "object" && err && "status" in err
        ? Number((err as { status?: number }).status) || 500
        : 500;
    return NextResponse.json({ error: errorMsg }, { status });
  }
}
