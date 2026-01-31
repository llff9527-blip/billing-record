import Link from "next/link";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const ledgers = await prisma.ledger.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      passwordHash: true,
      defaultCurrency: true,
      createdAt: true,
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">团队记账</h1>
        <Link
          href="/ledger/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium min-h-[44px] flex items-center"
        >
          创建账本
        </Link>
      </div>

      {ledgers.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          还没有账本，点击上方按钮创建第一个吧
        </p>
      ) : (
        <div className="space-y-3">
          {ledgers.map((ledger) => (
            <Link
              key={ledger.id}
              href={`/ledger/${ledger.id}`}
              className="block bg-white rounded-lg p-4 shadow-sm border border-gray-200 active:bg-gray-50"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {ledger.passwordHash && (
                    <span className="text-gray-400" title="密码保护">
                      🔒
                    </span>
                  )}
                  <span className="font-medium">{ledger.name}</span>
                </div>
                <span className="text-xs text-gray-400">
                  {ledger.createdAt.toLocaleDateString("zh-CN")}
                </span>
              </div>
              <div className="text-sm text-gray-500 mt-1">
                默认币种：{ledger.defaultCurrency}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
