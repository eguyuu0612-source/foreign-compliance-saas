"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { formatDateJa } from "@/lib/utils";
import type { Staff } from "@/lib/types";
import Link from "next/link";

type DocumentType = "hire" | "resign";

// デモ用スタッフデータ
const today = new Date();
const addDays = (d: number) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + d);
  return dt.toISOString().split("T")[0];
};
const DEMO_STAFF: Staff[] = [
  { id: "1", company_id: "demo", full_name: "NGUYEN VAN A", full_name_kanji: "グエン バン エー", nationality: "ベトナム", residence_card_number: "AB12345678CD", residence_status: "技術・人文知識・国際業務", residence_expiry: addDays(25), date_of_birth: "1995-08-20", gender: "男", address: "東京都新宿区〇〇1-2-3", employment_date: "2023-04-01", employment_status: "active", job_title: "エンジニア", created_at: new Date().toISOString() },
  { id: "2", company_id: "demo", full_name: "WANG FANG", full_name_kanji: "王 芳", nationality: "中国", residence_card_number: "CD98765432EF", residence_status: "特定技能1号", residence_expiry: addDays(55), date_of_birth: "1998-03-15", gender: "女", employment_date: "2024-01-15", employment_status: "active", job_title: "調理師", created_at: new Date().toISOString() },
  { id: "3", company_id: "demo", full_name: "SANTOS MARIA", nationality: "フィリピン", residence_status: "留学", residence_expiry: addDays(120), date_of_birth: "2000-11-30", gender: "女", employment_date: "2024-06-01", employment_status: "active", job_title: "アルバイト", created_at: new Date().toISOString() },
  { id: "4", company_id: "demo", full_name: "KIM JISOO", nationality: "韓国", residence_card_number: "GH11223344IJ", residence_status: "技能実習2号ロ", residence_expiry: addDays(200), date_of_birth: "1997-05-22", gender: "男", employment_date: "2022-09-01", employment_status: "active", job_title: "製造", created_at: new Date().toISOString() },
];

export default function DocumentPage() {
  const { id } = useParams();
  const router = useRouter();
  const [staff, setStaff] = useState<Staff | null>(null);
  const [companyName, setCompanyName] = useState("株式会社サンプル");
  const [documentType, setDocumentType] = useState<DocumentType>("hire");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url || url.includes("your-project")) {
        const stored = JSON.parse(localStorage.getItem("demo_staff") || "[]");
        const found = [...DEMO_STAFF, ...stored].find((s) => s.id === id);
        setStaff(found || null);
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const [{ data: staffData }, { data: companyData }] = await Promise.all([
        supabase.from("staff").select("*").eq("id", id).single(),
        supabase.from("companies").select("name").eq("id", user.id).single(),
      ]);

      if (staffData) setStaff(staffData);
      if (companyData) setCompanyName(companyData.name);
    } catch {
      setStaff(null);
    } finally {
      setLoading(false);
    }
  };

  // ブラウザのprint機能でPDFを生成
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        読み込み中...
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center mt-16">
        <p className="text-gray-500">スタッフが見つかりません</p>
        <Link href="/dashboard" className="text-blue-600 hover:underline mt-2 block">
          ダッシュボードへ戻る
        </Link>
      </div>
    );
  }

  const eventDate =
    documentType === "hire"
      ? staff.employment_date || ""
      : staff.resignation_date || new Date().toISOString().split("T")[0];

  return (
    <>
      {/* 操作パネル（印刷時は非表示） */}
      <div className="max-w-3xl mx-auto p-6 print:hidden">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.push(`/staff/${staff.id}`)}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            ← スタッフ詳細
          </button>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          ハローワーク届出書類の生成
        </h1>

        {/* 書類種別の選択 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            書類種別
          </label>
          <div className="flex gap-3">
            <button
              onClick={() => setDocumentType("hire")}
              className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${
                documentType === "hire"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              }`}
            >
              📋 雇入れ届出
            </button>
            <button
              onClick={() => setDocumentType("resign")}
              className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${
                documentType === "resign"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              }`}
            >
              📋 離職届出
            </button>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 font-medium text-lg mb-3 transition-colors"
        >
          🖨️ PDFとして印刷・保存
        </button>
        <p className="text-xs text-gray-400 text-center">
          ブラウザの印刷ダイアログで「PDFとして保存」を選択してください
        </p>
      </div>

      {/* 書類本体（印刷対象） */}
      <div className="max-w-3xl mx-auto px-6 pb-6 print:p-8">
        <div className="bg-white border-2 border-gray-800 p-8 print:border-black">
          {/* タイトル */}
          <h1 className="text-xl font-bold text-center border-b-2 border-gray-800 pb-4 mb-6">
            外国人雇用状況届出書（{documentType === "hire" ? "雇入れ" : "離職"}）
          </h1>

          <p className="text-xs text-right text-gray-500 mb-4">
            届出年月日: {new Date().toLocaleDateString("ja-JP")}
          </p>

          {/* 事業所情報 */}
          <section className="mb-6">
            <h2 className="text-sm font-bold bg-gray-100 px-3 py-1 mb-3 border border-gray-300">
              事業主情報
            </h2>
            <table className="w-full text-sm border-collapse">
              <tbody>
                <tr className="border border-gray-300">
                  <td className="px-3 py-2 bg-gray-50 w-40 font-medium">事業所名</td>
                  <td className="px-3 py-2">{companyName}</td>
                </tr>
                <tr className="border border-gray-300">
                  <td className="px-3 py-2 bg-gray-50 font-medium">所在地</td>
                  <td className="px-3 py-2"> </td>
                </tr>
                <tr className="border border-gray-300">
                  <td className="px-3 py-2 bg-gray-50 font-medium">電話番号</td>
                  <td className="px-3 py-2"> </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* 外国人情報 */}
          <section className="mb-6">
            <h2 className="text-sm font-bold bg-gray-100 px-3 py-1 mb-3 border border-gray-300">
              外国人労働者情報
            </h2>
            <table className="w-full text-sm border-collapse">
              <tbody>
                {[
                  ["氏名（ローマ字）", staff.full_name],
                  ["氏名（漢字・カタカナ）", staff.full_name_kanji || ""],
                  ["生年月日", staff.date_of_birth ? formatDateJa(staff.date_of_birth) : ""],
                  ["性別", staff.gender || ""],
                  ["国籍・地域", staff.nationality],
                  ["在留資格", staff.residence_status],
                  ["在留期間の満了日", formatDateJa(staff.residence_expiry)],
                  ["在留カード番号", staff.residence_card_number || ""],
                  [
                    documentType === "hire" ? "雇入年月日" : "離職年月日",
                    eventDate ? formatDateJa(eventDate) : "",
                  ],
                  ["職種", staff.job_title || ""],
                  ["住所", staff.address || ""],
                ].map(([label, value]) => (
                  <tr key={label} className="border border-gray-300">
                    <td className="px-3 py-2 bg-gray-50 w-48 font-medium">{label}</td>
                    <td className="px-3 py-2">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* 備考 */}
          <section>
            <h2 className="text-sm font-bold bg-gray-100 px-3 py-1 mb-2 border border-gray-300">
              備考
            </h2>
            <div className="border border-gray-300 h-16" />
          </section>

          <p className="text-xs text-gray-400 mt-6 text-center">
            ※ ハローワーク提出前に内容をご確認ください。雇用した翌月の末日（10人以上の場合は翌月10日）までに提出が必要です。
          </p>
        </div>
      </div>
    </>
  );
}
