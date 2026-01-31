import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyLedgerAccess } from "@/app/lib/auth";
import { Decimal } from "@prisma/client/runtime/library";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const unsettledEntries = await prisma.entry.findMany({
    where: { ledgerId: id, settledAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (unsettledEntries.length === 0) {
    return NextResponse.json(
      { error: "没有需要结算的条目" },
      { status: 400 }
    );
  }

  const now = new Date();

  const currencyTotals: Record<string, number> = {};
  for (const entry of unsettledEntries) {
    const amount = entry.amount instanceof Decimal ? entry.amount.toNumber() : Number(entry.amount);
    currencyTotals[entry.currency] = (currencyTotals[entry.currency] || 0) + amount;
  }

  const entriesSnapshot = unsettledEntries.map((e) => ({
    id: e.id,
    amount: e.amount instanceof Decimal ? e.amount.toNumber() : Number(e.amount),
    currency: e.currency,
    description: e.description,
    participantCount: e.participantCount,
    createdAt: e.createdAt,
  }));

  const settlement = await prisma.$transaction(async (tx) => {
    await tx.entry.updateMany({
      where: { ledgerId: id, settledAt: null },
      data: { settledAt: now },
    });

    return tx.settlement.create({
      data: {
        ledgerId: id,
        settledAt: now,
        currencyTotals,
        entriesSnapshot,
      },
    });
  });

  return NextResponse.json(settlement, { status: 201 });
}
