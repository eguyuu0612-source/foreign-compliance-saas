import Anthropic from "@anthropic-ai/sdk";
import type { ResidenceCardData } from "./types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function extractResidenceCardData(
  base64Image: string,
  mimeType: "image/jpeg" | "image/png" | "image/webp" = "image/jpeg"
): Promise<ResidenceCardData> {
  const response = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mimeType,
              data: base64Image,
            },
          },
          {
            type: "text",
            text: `この画像は日本の在留カード（Residence Card）です。
以下の情報を正確に読み取り、必ずJSON形式のみで返答してください。
マークダウンのコードブロックや説明文は不要です。JSONのみ出力してください。

抽出する項目：
- full_name: 氏名のローマ字表記（例: NGUYEN VAN A）
- full_name_kanji: 氏名の漢字・カタカナ表記（記載がなければ空文字）
- nationality: 国籍（例: ベトナム、中国、フィリピン）
- residence_status: 在留資格（例: 技術・人文知識・国際業務、特定技能1号、留学）
- residence_expiry: 在留期限をYYYY-MM-DD形式で（例: 2026-03-15）
- residence_card_number: 在留カード番号（例: AB12345678CD）
- date_of_birth: 生年月日をYYYY-MM-DD形式で（例: 1995-08-20）
- gender: 性別（男 または 女）
- confidence: 読取の信頼度を0から1の数値で（鮮明なら0.9以上）

読み取れない項目は空文字("")を設定してください。
日付は必ずYYYY-MM-DD形式に変換してください（例: 令和8年3月15日 → 2026-03-15）。

出力例：
{"full_name":"NGUYEN VAN A","full_name_kanji":"","nationality":"ベトナム","residence_status":"技術・人文知識・国際業務","residence_expiry":"2026-03-15","residence_card_number":"AB12345678CD","date_of_birth":"1995-08-20","gender":"男","confidence":0.95}`,
          },
        ],
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("OCRの結果をJSONとして解析できませんでした");
  }

  return JSON.parse(jsonMatch[0]) as ResidenceCardData;
}
