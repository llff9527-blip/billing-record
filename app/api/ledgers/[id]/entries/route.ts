import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyLedgerAccess } from "@/app/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const body = await request.json();
  const { amount, currency, description, participantCount } = body;

  if (!amount || !currency || !description) {
    return NextResponse.json(
      { error: "金额、币种和描述为必填项" },
      { status: 400 }
    );
  }

  const entry = await prisma.entry.create({
    data: {
      ledgerId: id,
      amount,
      currency,
      description,
      participantCount: participantCount || 1,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const url = new URL(request.url);
  const settled = url.searchParams.get("settled");

  const where: { ledgerId: string; settledAt?: null | { not: null } } = { ledgerId: id };

  if (settled === "false") {
    where.settledAt = null;
  } else if (settled === "true") {
    where.settledAt = { not: null };
  }

  const entries = await prisma.entry.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(entries);
}
