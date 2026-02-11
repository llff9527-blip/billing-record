"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { currencies } from "@/app/lib/currencies";

export default function NewLedgerPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState("CNY");
  const [depositAmount, setDepositAmount] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/ledgers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        password: password || undefined,
        defaultCurrency,
        depositAmount: depositAmount ? parseFloat(depositAmount) : undefined,
      }),
    });

    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      const data = await res.json();
      alert(data.error || "创建失败");
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">创建账本</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            账本名称 *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base"
            placeholder="例如：2024年1月团队开销"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            密码（可选，留空则为公开账本）
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base"
            placeholder="设置访问密码"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            默认币种
          </label>
          <select
            value={defaultCurrency}
            onChange={(e) => setDefaultCurrency(e.target.value)}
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
            入账金额（可选）
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base"
            placeholder="可选，输入入账总额"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white rounded-lg py-2 min-h-[44px] font-medium disabled:opacity-50"
          >
            {loading ? "创建中..." : "创建"}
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
