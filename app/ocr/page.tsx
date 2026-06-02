"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { ResidenceCardData } from "@/lib/types";

const RESULT_FIELDS: { key: keyof ResidenceCardData; label: string; type?: string }[] = [
  { key: "full_name", label: "氏名（ローマ字）" },
  { key: "full_name_kanji", label: "氏名（漢字・カタカナ）" },
  { key: "nationality", label: "国籍" },
  { key: "residence_status", label: "在留資格" },
  { key: "residence_expiry", label: "在留期限", type: "date" },
  { key: "residence_card_number", label: "在留カード番号" },
  { key: "date_of_birth", label: "生年月日", type: "date" },
  { key: "gender", label: "性別" },
];

export default function OcrPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<ResidenceCardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
      setOcrResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const input = fileInputRef.current;
    if (input) {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      handleFileChange({ target: input } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleOcr = async () => {
    if (!preview) return;
    setLoading(true);
    setError(null);

    try {
      const base64 = preview.split(",")[1];
      const mimeType = preview.split(";")[0].split(":")[1];

      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64, mimeType }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "OCRに失敗しました");
      }

      const result = await response.json();
      setOcrResult(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "OCRエラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const handleResultChange = (key: keyof ResidenceCardData, value: string) => {
    if (!ocrResult) return;
    setOcrResult({ ...ocrResult, [key]: value });
  };

  const handleRegister = async () => {
    if (!ocrResult) return;
    setSaving(true);

    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url || url.includes("your-project")) {
        // デモモード
        const existing = JSON.parse(localStorage.getItem("demo_staff") || "[]");
        const newStaff = {
          ...ocrResult,
          id: Date.now().toString(),
          company_id: "demo",
          employment_status: "active",
          created_at: new Date().toISOString(),
        };
        localStorage.setItem("demo_staff", JSON.stringify([...existing, newStaff]));
        router.push("/dashboard");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("ログインが必要です");

      const { error: insertError } = await supabase.from("staff").insert({
        company_id: user.id,
        full_name: ocrResult.full_name,
        full_name_kanji: ocrResult.full_name_kanji,
        nationality: ocrResult.nationality,
        residence_status: ocrResult.residence_status,
        residence_expiry: ocrResult.residence_expiry,
        residence_card_number: ocrResult.residence_card_number,
        date_of_birth: ocrResult.date_of_birth,
        gender: ocrResult.gender,
        employment_status: "active",
      });

      if (insertError) throw insertError;
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "登録に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.push("/dashboard")}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          ← ダッシュボード
        </button>
      </div>

      <h1 className="text-2xl font-bold mb-2 text-gray-800">
        在留カード自動読取（OCR）
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        在留カードの画像をアップロードするとAIが自動で情報を読み取ります
      </p>

      {/* ファイルアップロードエリア */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors mb-4"
      >
        {preview ? (
          <div>
            <img
              src={preview}
              alt="在留カードプレビュー"
              className="max-h-48 mx-auto rounded-lg shadow mb-3"
            />
            <p className="text-xs text-gray-400">クリックして画像を変更</p>
          </div>
        ) : (
          <div>
            <div className="text-5xl mb-3">📷</div>
            <p className="text-gray-600 font-medium">
              クリックまたはドラッグ＆ドロップ
            </p>
            <p className="text-sm text-gray-400 mt-1">JPG / PNG / WEBP 対応</p>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* OCR実行ボタン */}
      {preview && !ocrResult && (
        <button
          onClick={handleOcr}
          disabled={loading}
          className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 font-medium text-lg mb-4 transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              AI読み取り中...（数秒かかります）
            </span>
          ) : (
            "🔍 カードを読み取る"
          )}
        </button>
      )}

      {/* エラー表示 */}
      {error && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {/* OCR結果表示・編集フォーム */}
      {ocrResult && (
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">読取結果の確認</h2>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  ocrResult.confidence >= 0.8 ? "bg-green-500" : "bg-yellow-500"
                }`}
              />
              <span className="text-sm text-gray-500">
                信頼度: {Math.round(ocrResult.confidence * 100)}%
              </span>
            </div>
          </div>

          <p className="text-xs text-gray-400 mb-4">
            内容を確認・修正してから登録してください
          </p>

          <div className="space-y-3">
            {RESULT_FIELDS.map(({ key, label, type }) => (
              <div key={key}>
                <label className="block text-xs text-gray-500 mb-1">{label}</label>
                <input
                  type={type || "text"}
                  value={String((ocrResult as unknown as Record<string, unknown>)[key] || "")}
                  onChange={(e) =>
                    handleResultChange(key, e.target.value)
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-5">
            <button
              onClick={handleRegister}
              disabled={saving}
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium transition-colors"
            >
              {saving ? "登録中..." : "✅ この内容で登録する"}
            </button>
            <button
              onClick={() => {
                setOcrResult(null);
                setPreview(null);
              }}
              className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm transition-colors"
            >
              やり直す
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
