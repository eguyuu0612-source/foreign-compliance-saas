import Link from "next/link";

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          外国人雇用コンプライアンス管理
        </h1>
        <p className="text-lg text-gray-600">
          在留カード管理・期限アラート・OCR自動読取・ハローワーク書類生成
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="text-3xl mb-3">📋</div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">在留カード管理</h2>
          <p className="text-sm text-gray-600 mb-4">
            スタッフの在留カード情報を一元管理。期限90・60・30日前に自動アラート。
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-blue-600 text-white text-sm px-4 py-2 rounded-md hover:bg-blue-700"
          >
            ダッシュボードへ
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="text-3xl mb-3">📷</div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">OCR自動読取</h2>
          <p className="text-sm text-gray-600 mb-4">
            在留カードを撮影するだけでAIが自動読取。ワンクリックで登録完了。
          </p>
          <Link
            href="/ocr"
            className="inline-block bg-green-600 text-white text-sm px-4 py-2 rounded-md hover:bg-green-700"
          >
            カードを読み取る
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="text-3xl mb-3">📄</div>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">書類自動生成</h2>
          <p className="text-sm text-gray-600 mb-4">
            ハローワーク届出書類を自動入力。PDFでそのままダウンロード。
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-purple-600 text-white text-sm px-4 py-2 rounded-md hover:bg-purple-700"
          >
            書類を生成する
          </Link>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/register"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-blue-700 mr-4"
        >
          スタッフを登録する
        </Link>
        <Link
          href="/dashboard"
          className="inline-block border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-50"
        >
          ダッシュボードを見る
        </Link>
      </div>
    </div>
  );
}
