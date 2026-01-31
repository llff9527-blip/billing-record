"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { currencies } from "@/app/lib/currencies";
import DescriptionInput from "@/app/components/DescriptionInput";

export default function NewEntryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("");
  const [description, setDescription] = useState("");
  const [participantCount, setParticipantCount] = useState("1");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = sessionStorage.getItem(`ledger-token:${id}`);
    setToken(t);

    // Get default currency from last entry or ledger default
    const headers: Record<string, string> = {};
    if (t) headers["X-Ledger-Token"] = t;

    fetch(`/api/ledgers/${id}/entries?settled=false`, { headers })
      .then((r) => r.json())
      .then((entries: { currency: string; participantCount: number }[]) => {
        if (entries.length > 0) {
          setCurrency(entries[0].currency);
          setParticipantCount(String(entries[0].participantCount));
        } else {
          fetch(`/api/ledgers/${id}`, { headers })
            .then((r) => r.json())
            .then((ledger: { defaultCurrency: string }) => {
              setCurrency(ledger.defaultCurrency || "CNY");
            });
        }
      })
      .catch(() => setCurrency("CNY"));
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["X-Ledger-Token"] = token;

    const res = await fetch(`/api/ledgers/${id}/entries`, {
      method: "POST",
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
      alert(data.error || "记账失败");
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">新增记账</h1>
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
            placeholder="0.00"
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
            {loading ? "保存中..." : "保存"}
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
