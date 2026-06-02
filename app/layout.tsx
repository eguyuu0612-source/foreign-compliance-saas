import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "外国人雇用コンプライアンス管理",
  description: "在留カード管理・期限アラート・OCR読取・書類生成",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white border-b border-gray-200 px-6 py-3 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <a href="/dashboard" className="text-blue-700 font-bold text-lg">
              外国人雇用管理
            </a>
            <div className="flex gap-6 text-sm">
              <a href="/dashboard" className="text-gray-600 hover:text-blue-600 transition-colors">
                ダッシュボード
              </a>
              <a href="/register" className="text-gray-600 hover:text-blue-600 transition-colors">
                スタッフ登録
              </a>
              <a href="/ocr" className="text-gray-600 hover:text-blue-600 transition-colors">
                カード読取
              </a>
            </div>
          </div>
        </nav>
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
