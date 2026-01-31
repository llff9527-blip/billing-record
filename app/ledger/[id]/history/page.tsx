"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getCurrencySymbol, formatAmount } from "@/app/lib/currencies";

interface SnapshotEntry {
  id: string;
  amount: number;
  currency: string;
  description: string;
  participantCount: number;
  createdAt: string;
}

interface Settlement {
  id: string;
  settledAt: string;
  currencyTotals: Record<string, number>;
  entriesSnapshot: SnapshotEntry[];
}

export default function HistoryPage() {
  const { id } = useParams<{ id: string }>();
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem(`ledger-token:${id}`);
    const headers: Record<string, string> = {};
    if (token) headers["X-Ledger-Token"] = token;

    fetch(`/api/ledgers/${id}/settlements`, { headers })
      .then((r) => r.json())
      .then((data) => {
        setSettlements(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="text-center py-12 text-gray-500">加载中...</p>;
  }

  return (
    <div>
      <Link href={`/ledger/${id}`} className="text-blue-600 text-sm">
        ← 返回账本
      </Link>
      <h1 className="text-xl font-bold mb-4">结算历史</h1>

      {settlements.length === 0 ? (
        <p className="text-gray-500 text-center py-8">暂无结算记录</p>
      ) : (
        <div className="space-y-3">
          {settlements.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200"
            >
              <button
                onClick={() => setExpanded(expanded === s.id ? null : s.id)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    {new Date(s.settledAt).toLocaleString("zh-CN")}
                  </span>
                  <span className="text-xs text-gray-400">
                    {expanded === s.id ? "收起" : "展开"}
                  </span>
                </div>
                <div className="mt-2 space-y-1">
                  {Object.entries(s.currencyTotals).map(([currency, total]) => (
                    <div key={currency} className="font-bold">
                      {getCurrencySymbol(currency)} {formatAmount(Number(total))}{" "}
                      <span className="text-gray-500 font-normal text-sm">
                        {currency}
                      </span>
                    </div>
                  ))}
                </div>
              </button>

              {expanded === s.id && (
                <div className="border-t border-gray-100 px-4 pb-4">
                  <p className="text-sm text-gray-500 mt-3 mb-2">
                    包含 {s.entriesSnapshot.length} 条记录
                  </p>
                  <div className="space-y-2">
                    {s.entriesSnapshot.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex justify-between items-start text-sm"
                      >
                        <div>
                          <p>{entry.description}</p>
                          {entry.participantCount > 1 && (
                            <p className="text-xs text-gray-400">
                              {entry.participantCount} 人分摊
                            </p>
                          )}
                        </div>
                        <span className="font-medium whitespace-nowrap ml-2">
                          {getCurrencySymbol(entry.currency)}{" "}
                          {formatAmount(Number(entry.amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
