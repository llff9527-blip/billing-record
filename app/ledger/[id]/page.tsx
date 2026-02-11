"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import PasswordModal from "@/app/components/PasswordModal";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import { getCurrencySymbol, formatAmount } from "@/app/lib/currencies";

interface Entry {
  id: string;
  amount: string;
  currency: string;
  description: string;
  participantCount: number;
  createdAt: string;
  settledAt: string | null;
}

interface Ledger {
  id: string;
  name: string;
  hasPassword: boolean;
  defaultCurrency: string;
  depositAmount: string | null;
}

export default function LedgerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [settleConfirm, setSettleConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isEditingDeposit, setIsEditingDeposit] = useState(false);
  const [editDepositValue, setEditDepositValue] = useState("");

  const getHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const t = token || sessionStorage.getItem(`ledger-token:${id}`);
    if (t) headers["X-Ledger-Token"] = t;
    return headers;
  }, [id, token]);

  const loadData = useCallback(async () => {
    const headers = getHeaders();

    const ledgerRes = await fetch(`/api/ledgers/${id}`, { headers });
    if (ledgerRes.status === 401) {
      setNeedsPassword(true);
      setLoading(false);
      return;
    }
    if (!ledgerRes.ok) {
      alert("账本不存在");
      router.push("/");
      return;
    }
    setLedger(await ledgerRes.json());

    const entriesRes = await fetch(`/api/ledgers/${id}/entries?settled=false`, {
      headers,
    });
    if (entriesRes.ok) {
      setEntries(await entriesRes.json());
    }
    setLoading(false);
  }, [id, router, getHeaders]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handlePasswordVerified(newToken: string) {
    setToken(newToken);
    setNeedsPassword(false);
    setLoading(true);
    setTimeout(loadData, 100);
  }

  async function handleSettle() {
    setSettleConfirm(false);
    const res = await fetch(`/api/ledgers/${id}/settle`, {
      method: "POST",
      headers: getHeaders(),
    });
    if (res.ok) {
      setEntries([]);
    } else {
      const data = await res.json();
      alert(data.error || "清账失败");
    }
  }

  async function handleSaveDeposit() {
    const value = editDepositValue.trim();
    const depositAmount = value === "" ? null : parseFloat(value);
    if (depositAmount !== null && (isNaN(depositAmount) || depositAmount < 0)) {
      alert("请输入有效的非负金额");
      return;
    }
    const res = await fetch(`/api/ledgers/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({ depositAmount }),
    });
    if (res.ok) {
      setIsEditingDeposit(false);
      loadData();
    } else {
      const data = await res.json();
      alert(data.error || "保存失败");
    }
  }

  async function handleDelete(entryId: string) {
    setDeleteTarget(null);
    const res = await fetch(`/api/ledgers/${id}/entries/${entryId}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (res.ok) {
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
    } else {
      const data = await res.json();
      alert(data.error || "删除失败");
    }
  }

  if (needsPassword) {
    return <PasswordModal ledgerId={id} onVerified={handlePasswordVerified} />;
  }

  if (loading) {
    return <p className="text-center py-12 text-gray-500">加载中...</p>;
  }

  const totals: Record<string, number> = {};
  const perPerson: Record<string, number> = {};
  for (const e of entries) {
    const amt = Number(e.amount);
    totals[e.currency] = (totals[e.currency] || 0) + amt;
    perPerson[e.currency] = (perPerson[e.currency] || 0) + amt / e.participantCount;
  }

  const depositAmount = ledger?.depositAmount ? Number(ledger.depositAmount) : null;
  const totalAllExpenses = entries.reduce((sum, e) => sum + Number(e.amount), 0);
  const depositBalance = depositAmount !== null ? depositAmount - totalAllExpenses : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link href="/" className="text-blue-600 text-sm">
            ← 返回
          </Link>
          <h1 className="text-xl font-bold">{ledger?.name}</h1>
        </div>
        <Link
          href={`/ledger/${id}/entry/new`}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium min-h-[44px] flex items-center"
        >
          记账
        </Link>
      </div>

      {/* 汇总 */}
      {(Object.keys(totals).length > 0 || depositAmount !== null) && (
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 mb-4">
          <div className="flex gap-4">
            {/* 左侧：未结算汇总 */}
            <div className="flex-1">
              <h2 className="text-sm font-medium text-gray-500 mb-2">未结算汇总</h2>
              {Object.keys(totals).length > 0 ? (
                <div className="space-y-1">
                  {Object.entries(totals).map(([currency, total]) => (
                    <div key={currency}>
                      <span className="font-bold text-lg">
                        {getCurrencySymbol(currency)} {formatAmount(total)}
                      </span>
                      <p className="text-sm text-gray-500">
                        人均 {getCurrencySymbol(currency)} {formatAmount(perPerson[currency])}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">暂无支出</p>
              )}
            </div>

            {/* 右侧：入账余额 */}
            <div className="flex-1 border-l border-gray-200 pl-4">
              <h2 className="text-sm font-medium text-gray-500 mb-2">入账余额</h2>
              {isEditingDeposit ? (
                <div className="space-y-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editDepositValue}
                    onChange={(e) => setEditDepositValue(e.target.value)}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                    placeholder="输入入账金额"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSaveDeposit}
                      className="text-sm text-blue-600 font-medium"
                    >
                      保存
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingDeposit(false)}
                      className="text-sm text-gray-500"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : depositAmount !== null ? (
                <div>
                  <span className={`font-bold text-lg ${depositBalance! < 0 ? "text-red-600" : ""}`}>
                    {getCurrencySymbol(ledger!.defaultCurrency)} {formatAmount(depositBalance!)}
                  </span>
                  <p className="text-sm text-gray-500">
                    入账 {getCurrencySymbol(ledger!.defaultCurrency)} {formatAmount(depositAmount)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditDepositValue(depositAmount.toString());
                      setIsEditingDeposit(true);
                    }}
                    className="text-sm text-blue-600 mt-1"
                  >
                    编辑
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditDepositValue("");
                    setIsEditingDeposit(true);
                  }}
                  className="text-sm text-blue-600"
                >
                  设置入账金额
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 操作栏 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => entries.length > 0 && setSettleConfirm(true)}
          disabled={entries.length === 0}
          className="flex-1 bg-green-600 text-white rounded-lg py-2 min-h-[44px] font-medium disabled:opacity-50"
        >
          清账结算
        </button>
        <Link
          href={`/ledger/${id}/history`}
          className="flex-1 border border-gray-300 rounded-lg py-2 min-h-[44px] font-medium text-center flex items-center justify-center"
        >
          历史记录
        </Link>
      </div>

      {/* 条目列表 */}
      {entries.length === 0 ? (
        <p className="text-gray-500 text-center py-8">暂无记账条目</p>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-lg p-4 shadow-sm border border-gray-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium">{entry.description}</p>
                  <p className="text-lg font-bold mt-1">
                    {getCurrencySymbol(entry.currency)} {formatAmount(Number(entry.amount))}
                  </p>
                  {entry.participantCount > 1 && (
                    <p className="text-sm text-gray-500">
                      {entry.participantCount} 人分摊 · 人均{" "}
                      {getCurrencySymbol(entry.currency)}{" "}
                      {formatAmount(Number(entry.amount) / entry.participantCount)}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(entry.createdAt).toLocaleString("zh-CN")}
                  </p>
                </div>
                <div className="flex gap-2 ml-2">
                  <Link
                    href={`/ledger/${id}/entry/${entry.id}/edit`}
                    className="text-blue-600 text-sm min-h-[44px] flex items-center px-2"
                  >
                    编辑
                  </Link>
                  <button
                    onClick={() => setDeleteTarget(entry.id)}
                    className="text-red-600 text-sm min-h-[44px] flex items-center px-2"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 清账确认 */}
      {settleConfirm && (
        <ConfirmDialog
          title="确认清账"
          message={`将结算 ${entries.length} 条记录，结算后金额归零但保留历史记录。`}
          confirmText="确认清账"
          onConfirm={handleSettle}
          onCancel={() => setSettleConfirm(false)}
        />
      )}

      {/* 删除确认 */}
      {deleteTarget && (
        <ConfirmDialog
          title="确认删除"
          message="删除后无法恢复，确定要删除这条记录吗？"
          confirmText="删除"
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
