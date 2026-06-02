// 在留期限までの残り日数を計算する
export function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// 残り日数に応じたバッジ情報を返す
export function getExpiryBadge(expiryDate: string) {
  const days = getDaysUntilExpiry(expiryDate);

  if (days < 0) {
    return { label: "期限切れ", className: "bg-gray-200 text-gray-700", days };
  } else if (days <= 30) {
    return { label: `残${days}日`, className: "bg-red-100 text-red-700 font-bold", days };
  } else if (days <= 60) {
    return { label: `残${days}日`, className: "bg-orange-100 text-orange-700", days };
  } else if (days <= 90) {
    return { label: `残${days}日`, className: "bg-yellow-100 text-yellow-700", days };
  } else {
    return { label: `残${days}日`, className: "bg-green-100 text-green-700", days };
  }
}

// 日付を日本語形式にフォーマットする
export function formatDateJa(dateStr: string): string {
  if (!dateStr) return "未登録";
  return new Date(dateStr).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
