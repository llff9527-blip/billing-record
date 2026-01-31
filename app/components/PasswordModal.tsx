"use client";

import { useState } from "react";

export default function PasswordModal({
  ledgerId,
  onVerified,
}: {
  ledgerId: string;
  onVerified: (token: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch(`/api/ledgers/${ledgerId}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    const data = await res.json();

    if (res.ok) {
      if (data.token) {
        sessionStorage.setItem(`ledger-token:${ledgerId}`, data.token);
      }
      onVerified(data.token || "");
    } else {
      setError(data.error || "验证失败");
    }

    setLoading(false);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm">
        <h2 className="text-lg font-bold mb-4">输入账本密码</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="请输入密码"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base mb-3"
            autoFocus
          />
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white rounded-lg py-2 min-h-[44px] font-medium disabled:opacity-50"
          >
            {loading ? "验证中..." : "确认"}
          </button>
        </form>
      </div>
    </div>
  );
}
