import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { hashPassword } from "@/app/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, password, defaultCurrency, depositAmount } = body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "账本名称不能为空" }, { status: 400 });
  }

  const data: { name: string; defaultCurrency?: string; passwordHash?: string; depositAmount?: number | string } = {
    name: name.trim(),
  };

  if (defaultCurrency) {
    data.defaultCurrency = defaultCurrency;
  }

  if (password && typeof password === "string" && password.length > 0) {
    data.passwordHash = await hashPassword(password);
  }

  if (depositAmount !== undefined && depositAmount !== null) {
    const parsed = Number(depositAmount);
    if (isNaN(parsed) || parsed < 0) {
      return NextResponse.json({ error: "入账金额必须为非负数" }, { status: 400 });
    }
    data.depositAmount = depositAmount;
  }

  const ledger = await prisma.ledger.create({ data });

  return NextResponse.json(ledger, { status: 201 });
}

export async function GET() {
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

  const result = ledgers.map((l) => ({
    id: l.id,
    name: l.name,
    hasPassword: !!l.passwordHash,
    defaultCurrency: l.defaultCurrency,
    createdAt: l.createdAt,
  }));

  return NextResponse.json(result);
}
