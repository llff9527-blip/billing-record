"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { currencies } from "@/app/lib/currencies";
import DescriptionInput from "@/app/components/DescriptionInput";

export default function EditEntryPage() {
  const { id, entryId } = useParams<{ id: string; entryId: string }>();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("");
  const [description, setDescription] = useState("");
  const [participantCount, setParticipantCount] = useState("1");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = sessionStorage.getItem(`ledger-token:${id}`);
    setToken(t);

    const headers: Record<string, string> = {};
    if (t) headers["X-Ledger-Token"] = t;

    fetch(`/api/ledgers/${id}/entries`, { headers })
      .then((r) => r.json())
      .then((entries: { id: string; amount: string; currency: string; description: string; participantCount: number }[]) => {
        const entry = entries.find((e) => e.id === entryId);
        if (entry) {
          setAmount(String(Number(entry.amount)));
          setCurrency(entry.currency);
          setDescription(entry.description);
          setParticipantCount(String(entry.participantCount));
        }
        setFetching(false);
      })
      .catch(() => setFetching(false));
  }, [id, entryId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["X-Ledger-Token"] = token;

    const res = await fetch(`/api/ledgers/${id}/entries/${entryId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        amount: parseFloat(amount),
        currency,
        description,
        participantCount: parseInt(participantCount) || 1,
      }),
    });

    if (res.ok) {
      router.push(`/ledger/${id}`);
      router.refresh();
    } else {
      const data = await res.json();
      alert(data.error || "更新失败");
      setLoading(false);
    }
  }

  if (fetching) {
    return <p className="text-center py-12 text-gray-500">加载中...</p>;
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">编辑记账</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            金额 *
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            币种
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base bg-white"
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.symbol} {c.name}（{c.code}）
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            描述 *
          </label>
          <DescriptionInput
            ledgerId={id}
            token={token}
            value={description}
            onChange={setDescription}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            参与人数
          </label>
          <input
            type="number"
            inputMode="numeric"
            value={participantCount}
            onChange={(e) => setParticipantCount(e.target.value)}
            min={1}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white rounded-lg py-2 min-h-[44px] font-medium disabled:opacity-50"
          >
            {loading ? "保存中..." : "保存修改"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 border border-gray-300 rounded-lg py-2 min-h-[44px] font-medium"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
