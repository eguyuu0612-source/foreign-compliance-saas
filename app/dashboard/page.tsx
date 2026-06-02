"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getExpiryBadge, formatDateJa } from "@/lib/utils";
import type { Staff } from "@/lib/types";

export default function DashboardPage() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "alert">("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      // デモ用: Supabaseが未設定の場合はダミーデータを表示
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url || url.includes("your-project")) {
        setStaffList(DEMO_STAFF);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .eq("employment_status", "active")
        .order("residence_expiry", { ascending: true });

      if (error) throw error;
      setStaffList(data || []);
    } catch (err) {
      setError("データの取得に失敗しました。環境変数を確認してください。");
      setStaffList(DEMO_STAFF);
    } finally {
      setLoading(false);
    }
  };

  const filteredStaff =
    filter === "alert"
      ? staffList.filter((s) => getExpiryBadge(s.residence_expiry).days <= 90)
      : staffList;

  const alertCount = staffList.filter(
    (s) => getExpiryBadge(s.residence_expiry).days <= 90
  ).length;

  const expiredCount = staffList.filter(
    (s) => getExpiryBadge(s.residence_expiry).days < 0
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 animate-pulse">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">ダッシュボード</h1>
        <div className="flex gap-3">
          <Link
            href="/ocr"
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium"
          >
            📷 カードを読み取る
          </Link>
          <Link
            href="/register"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            ＋ スタッフを登録
          </Link>
        </div>
      </div>

      {/* デモ表示バナー */}
      {error && (
        <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 px-4 py-3 rounded mb-4 text-sm">
          ⚠️ デモモードで表示中。.env.local に Supabase の設定を入力すると実際のデータが表示されます。
        </div>
      )}

      {/* サマリーカード */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">在籍スタッフ数</div>
          <div className="text-4xl font-bold text-gray-800">{staffList.length}</div>
          <div className="text-xs text-gray-400 mt-1">名</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm">
          <div className="text-sm text-red-600 mb-1">要注意（90日以内）</div>
          <div className="text-4xl font-bold text-red-700">{alertCount}</div>
          <div className="text-xs text-red-400 mt-1">名</div>
        </div>
        <div className="bg-gray-50 border rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">期限切れ</div>
          <div className="text-4xl font-bold text-gray-600">{expiredCount}</div>
          <div className="text-xs text-gray-400 mt-1">名</div>
        </div>
      </div>

      {/* フィルタータブ */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-white border text-gray-600 hover:bg-gray-50"
          }`}
        >
          全スタッフ（{staffList.length}）
        </button>
        <button
          onClick={() => setFilter("alert")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            filter === "alert"
              ? "bg-red-600 text-white"
              : "bg-white border text-gray-600 hover:bg-gray-50"
          }`}
        >
          ⚠️ 要注意（{alertCount}）
        </button>
      </div>

      {/* スタッフ一覧テーブル */}
      {filteredStaff.length === 0 ? (
        <div className="bg-white border rounded-xl p-12 text-center text-gray-500">
          <p className="text-lg mb-2">スタッフが登録されていません</p>
          <Link href="/register" className="text-blue-600 hover:underline text-sm">
            最初のスタッフを登録する →
          </Link>
        </div>
      ) : (
        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-5 py-3 text-gray-600 font-medium">氏名</th>
                <th className="text-left px-5 py-3 text-gray-600 font-medium">国籍</th>
                <th className="text-left px-5 py-3 text-gray-600 font-medium">在留資格</th>
                <th className="text-left px-5 py-3 text-gray-600 font-medium">在留期限</th>
                <th className="text-left px-5 py-3 text-gray-600 font-medium">残り日数</th>
                <th className="text-left px-5 py-3 text-gray-600 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStaff.map((staff) => {
                const badge = getExpiryBadge(staff.residence_expiry);
                return (
                  <tr key={staff.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-medium text-gray-800">{staff.full_name}</div>
                      {staff.full_name_kanji && (
                        <div className="text-xs text-gray-500">{staff.full_name_kanji}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-600">{staff.nationality}</td>
                    <td className="px-5 py-3 text-gray-600">{staff.residence_status}</td>
                    <td className="px-5 py-3 text-gray-600">
                      {formatDateJa(staff.residence_expiry)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-3">
                        <Link
                          href={`/staff/${staff.id}`}
                          className="text-blue-600 hover:underline text-xs"
                        >
                          詳細
                        </Link>
                        <Link
                          href={`/documents/${staff.id}`}
                          className="text-green-600 hover:underline text-xs"
                        >
                          書類生成
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Supabase未設定時のデモデータ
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
    residence_status: "技能実習2号",
    residence_expiry: addDays(200),
    date_of_birth: "1997-05-22",
    gender: "男",
    employment_date: "2022-09-01",
    employment_status: "active",
    job_title: "製造",
    created_at: new Date().toISOString(),
  },
];
