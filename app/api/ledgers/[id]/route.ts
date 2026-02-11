import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyLedgerAccess, hashPassword } from "@/app/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const ledger = await prisma.ledger.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      passwordHash: true,
      defaultCurrency: true,
      depositAmount: true,
      createdAt: true,
    },
  });

  if (!ledger) {
    return NextResponse.json({ error: "账本不存在" }, { status: 404 });
  }

  return NextResponse.json({
    id: ledger.id,
    name: ledger.name,
    hasPassword: !!ledger.passwordHash,
    defaultCurrency: ledger.defaultCurrency,
    depositAmount: ledger.depositAmount?.toString() ?? null,
    createdAt: ledger.createdAt,
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const body = await request.json();
  const { name, password, defaultCurrency, removePassword, depositAmount } = body;

  const data: { name?: string; defaultCurrency?: string; passwordHash?: string | null; depositAmount?: number | string | null } = {};

  if (name && typeof name === "string" && name.trim()) {
    data.name = name.trim();
  }

  if (defaultCurrency) {
    data.defaultCurrency = defaultCurrency;
  }

  if (removePassword) {
    data.passwordHash = null;
  } else if (password && typeof password === "string" && password.length > 0) {
    data.passwordHash = await hashPassword(password);
  }

  if (depositAmount !== undefined) {
    if (depositAmount === null || depositAmount === "") {
      data.depositAmount = null;
    } else {
      const parsed = Number(depositAmount);
      if (isNaN(parsed) || parsed < 0) {
        return NextResponse.json({ error: "入账金额必须为非负数" }, { status: 400 });
      }
      data.depositAmount = depositAmount;
    }
  }

  const ledger = await prisma.ledger.update({
    where: { id },
    data,
  });

  return NextResponse.json({
    id: ledger.id,
    name: ledger.name,
    hasPassword: !!ledger.passwordHash,
    defaultCurrency: ledger.defaultCurrency,
    depositAmount: ledger.depositAmount?.toString() ?? null,
    createdAt: ledger.createdAt,
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.ledger.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
