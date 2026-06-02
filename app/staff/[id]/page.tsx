"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getExpiryBadge, formatDateJa } from "@/lib/utils";
import type { Staff } from "@/lib/types";
import Link from "next/link";

export default function StaffDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const [resigning, setResigning] = useState(false);
  const [resignDate, setResignDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  useEffect(() => {
    fetchStaff();
  }, [id]);

  const fetchStaff = async () => {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url || url.includes("your-project")) {
        // デモデータから検索
        const stored = JSON.parse(localStorage.getItem("demo_staff") || "[]");
        const found = [...DEMO_STAFF, ...stored].find((s) => s.id === id);
        setStaff(found || null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setStaff(data);
    } catch {
      setStaff(null);
    } finally {
      setLoading(false);
    }
  };

  const handleResign = async () => {
    if (!staff || !confirm("離職処理を行いますか？")) return;
    setResigning(true);

    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url || url.includes("your-project")) {
        alert("デモモードのため離職処理は保存されません");
        router.push("/dashboard");
        return;
      }

      const { error } = await supabase
        .from("staff")
        .update({
          employment_status: "resigned",
          resignation_date: resignDate,
        })
        .eq("id", staff.id);

      if (error) throw error;
      router.push("/dashboard");
    } catch (err) {
      alert("処理に失敗しました");
    } finally {
      setResigning(false);
    }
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

  const badge = getExpiryBadge(staff.residence_expiry);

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

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{staff.full_name}</h1>
          {staff.full_name_kanji && (
            <p className="text-gray-500 text-sm">{staff.full_name_kanji}</p>
          )}
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.className}`}>
          {badge.label}
        </span>
      </div>

      {/* 基本情報 */}
      <div className="bg-white border rounded-xl p-5 shadow-sm mb-4">
        <h2 className="font-semibold text-gray-700 mb-3">在留カード情報</h2>
        <dl className="space-y-2 text-sm">
          {[
            ["国籍", staff.nationality],
            ["在留資格", staff.residence_status],
            ["在留期限", formatDateJa(staff.residence_expiry)],
            ["在留カード番号", staff.residence_card_number || "未登録"],
            ["生年月日", staff.date_of_birth ? formatDateJa(staff.date_of_birth) : "未登録"],
            ["性別", staff.gender || "未登録"],
          ].map(([label, value]) => (
            <div key={label} className="flex">
              <dt className="w-40 text-gray-500 shrink-0">{label}</dt>
              <dd className="text-gray-800">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 雇用情報 */}
      <div className="bg-white border rounded-xl p-5 shadow-sm mb-4">
        <h2 className="font-semibold text-gray-700 mb-3">雇用情報</h2>
        <dl className="space-y-2 text-sm">
          {[
            ["職種", staff.job_title || "未登録"],
            ["雇用年月日", staff.employment_date ? formatDateJa(staff.employment_date) : "未登録"],
            ["住所", staff.address || "未登録"],
            ["在職状況", staff.employment_status === "active" ? "在職中" : "離職"],
          ].map(([label, value]) => (
            <div key={label} className="flex">
              <dt className="w-40 text-gray-500 shrink-0">{label}</dt>
              <dd className="text-gray-800">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* アクションボタン */}
      <div className="flex gap-3">
        <Link
          href={`/documents/${staff.id}`}
          className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-center text-sm font-medium hover:bg-green-700 transition-colors"
        >
          📄 書類生成
        </Link>

        {staff.employment_status === "active" && (
          <div className="flex-1">
            <div className="flex gap-2">
              <input
                type="date"
                value={resignDate}
                onChange={(e) => setResignDate(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <button
                onClick={handleResign}
                disabled={resigning}
                className="bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm hover:bg-red-200 disabled:opacity-50 whitespace-nowrap"
              >
                {resigning ? "処理中..." : "離職登録"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// デモデータ（dashboard/page.tsxと同じ内容を参照用に定義）
const today = new Date();
const addDays = (d: number) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + d);
  return dt.toISOString().split("T")[0];
};

const DEMO_STAFF: Staff[] = [
  {
    id: "1",
    company_id: "demo",
    full_name: "NGUYEN VAN A",
    full_name_kanji: "グエン バン エー",
    nationality: "ベトナム",
    residence_card_number: "AB12345678CD",
    residence_status: "技術・人文知識・国際業務",
    residence_expiry: addDays(25),
    date_of_birth: "1995-08-20",
    gender: "男",
    address: "東京都新宿区〇〇1-2-3",
    employment_date: "2023-04-01",
    employment_status: "active",
    job_title: "エンジニア",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    company_id: "demo",
    full_name: "WANG FANG",
    full_name_kanji: "王 芳",
    nationality: "中国",
    residence_card_number: "CD98765432EF",
    residence_status: "特定技能1号",
    residence_expiry: addDays(55),
    date_of_birth: "1998-03-15",
    gender: "女",
    employment_date: "2024-01-15",
    employment_status: "active",
    job_title: "調理師",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    company_id: "demo",
    full_name: "SANTOS MARIA",
    nationality: "フィリピン",
    residence_status: "留学",
    residence_expiry: addDays(120),
    date_of_birth: "2000-11-30",
    gender: "女",
    employment_date: "2024-06-01",
    employment_status: "active",
    job_title: "アルバイト",
    created_at: new Date().toISOString(),
  },
  {
    id: "4",
    company_id: "demo",
    full_name: "KIM JISOO",
    nationality: "韓国",
    residence_card_number: "GH11223344IJ",
    residence_status: "技能実習2号ロ",
    residence_expiry: addDays(200),
    date_of_birth: "1997-05-22",
    gender: "男",
    employment_date: "2022-09-01",
    employment_status: "active",
    job_title: "製造",
    created_at: new Date().toISOString(),
  },
];
