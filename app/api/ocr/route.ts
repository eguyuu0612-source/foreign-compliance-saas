import { NextRequest, NextResponse } from "next/server";
import { extractResidenceCardData } from "@/lib/ocr";

export async function POST(req: NextRequest) {
  try {
    const { base64, mimeType } = await req.json();

    if (!base64) {
      return NextResponse.json(
        { message: "画像データが不足しています" },
        { status: 400 }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY.includes("your-")) {
      return NextResponse.json(
        { message: "ANTHROPIC_API_KEY が設定されていません。.env.local を確認してください。" },
        { status: 500 }
      );
    }

    const result = await extractResidenceCardData(
      base64,
      mimeType || "image/jpeg"
    );

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("OCR APIエラー:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "OCRに失敗しました" },
      { status: 500 }
    );
  }
}
