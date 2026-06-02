"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const RESIDENCE_STATUS_OPTIONS = [
  "技術・人文知識・国際業務",
  "特定技能1号",
  "特定技能2号",
  "技能実習1号ロ",
  "技能実習2号ロ",
  "技能実習3号ロ",
  "留学",
  "家族滞在",
  "永住者",
  "日本人の配偶者等",
  "永住者の配偶者等",
  "定住者",
  "技能",
  "経営・管理",
  "高度専門職1号",
  "高度専門職2号",
  "その他",
];

const INITIAL_FORM = {
  full_name: "",
  full_name_kanji: "",
  nationality: "",
  residence_card_number: "",
  residence_status: "",
  residence_expiry: "",
  date_of_birth: "",
  gender: "",
  address: "",
  employment_date: "",
  job_title: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Supabaseが設定されている場合はDBに保存
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url || url.includes("your-project")) {
        // デモモード: ローカルストレージに保存
        const existing = JSON.parse(localStorage.getItem("demo_staff") || "[]");
        const newStaff = {
          ...form,
          id: Date.now().toString(),
          company_id: "demo",
          employment_status: "active",
          created_at: new Date().toISOString(),
        };
        localStorage.setItem("demo_staff", JSON.stringify([...existing, newStaff]));
        setSuccess(true);
        setTimeout(() => router.push("/dashboard"), 1500);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("ログインが必要です");

      const { error: insertError } = await supabase.from("staff").insert({
        ...form,
        company_id: user.id,
        employment_status: "active",
      });

      if (insertError) throw insertError;

      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "登録に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center mt-16">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="text-xl font-semibold text-gray-800">登録が完了しました</h2>
        <p className="text-gray-500 mt-2">ダッシュボードへ移動します...</p>
      </div>
    );
  }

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

      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        外国人スタッフ登録
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-white border rounded-xl p-6 shadow-sm">
        {/* 氏名（ローマ字） */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            氏名（ローマ字）<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            required
            placeholder="例: NGUYEN VAN A"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        {/* 氏名（漢字・カタカナ） */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            氏名（漢字・カタカナ）
          </label>
          <input
            type="text"
            name="full_name_kanji"
            value={form.full_name_kanji}
            onChange={handleChange}
            placeholder="例: グエン バン エー"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        {/* 国籍・性別（横並び） */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              国籍<span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nationality"
              value={form.nationality}
              onChange={handleChange}
              required
              placeholder="例: ベトナム"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              性別
            </label>
            <select
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">選択してください</option>
              <option value="男">男</option>
              <option value="女">女</option>
            </select>
          </div>
        </div>

        {/* 在留カード番号 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            在留カード番号
          </label>
          <input
            type="text"
            name="residence_card_number"
            value={form.residence_card_number}
            onChange={handleChange}
            placeholder="例: AB12345678CD"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        {/* 在留資格 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            在留資格<span className="text-red-500">*</span>
          </label>
          <select
            name="residence_status"
            value={form.residence_status}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="">選択してください</option>
            {RESIDENCE_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* 在留期限・生年月日（横並び） */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              在留期限<span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="residence_expiry"
              value={form.residence_expiry}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              生年月日
            </label>
            <input
              type="date"
              name="date_of_birth"
              value={form.date_of_birth}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        {/* 住所 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            住所
          </label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={2}
            placeholder="例: 東京都新宿区〇〇1-2-3"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        {/* 雇用年月日・職種（横並び） */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              雇用年月日
            </label>
            <input
              type="date"
              name="employment_date"
              value={form.employment_date}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              職種
            </label>
            <input
              type="text"
              name="job_title"
              value={form.job_title}
              onChange={handleChange}
              placeholder="例: エンジニア"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        {/* ボタン */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2.5 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? "登録中..." : "登録する"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="px-4 py-2.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-sm"
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  );
}
