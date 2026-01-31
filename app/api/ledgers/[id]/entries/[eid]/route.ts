import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyLedgerAccess } from "@/app/lib/auth";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; eid: string }> }
) {
  const { id, eid } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const entry = await prisma.entry.findUnique({ where: { id: eid } });
  if (!entry || entry.ledgerId !== id) {
    return NextResponse.json({ error: "记账条目不存在" }, { status: 404 });
  }

  if (entry.settledAt) {
    return NextResponse.json({ error: "已结算的条目不可编辑" }, { status: 400 });
  }

  const body = await request.json();
  const { amount, currency, description, participantCount } = body;

  const data: { amount?: number; currency?: string; description?: string; participantCount?: number } = {};

  if (amount !== undefined) data.amount = amount;
  if (currency) data.currency = currency;
  if (description) data.description = description;
  if (participantCount !== undefined) data.participantCount = participantCount;

  const updated = await prisma.entry.update({
    where: { id: eid },
    data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; eid: string }> }
) {
  const { id, eid } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const entry = await prisma.entry.findUnique({ where: { id: eid } });
  if (!entry || entry.ledgerId !== id) {
    return NextResponse.json({ error: "记账条目不存在" }, { status: 404 });
  }

  if (entry.settledAt) {
    return NextResponse.json({ error: "已结算的条目不可删除" }, { status: 400 });
  }

  await prisma.entry.delete({ where: { id: eid } });

  return NextResponse.json({ ok: true });
}
