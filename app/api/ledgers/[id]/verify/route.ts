import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyPassword, generateToken } from "@/app/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const ledger = await prisma.ledger.findUnique({
    where: { id },
    select: { passwordHash: true },
  });

  if (!ledger) {
    return NextResponse.json({ error: "账本不存在" }, { status: 404 });
  }

  if (!ledger.passwordHash) {
    return NextResponse.json({ token: null, message: "该账本无需密码" });
  }

  const body = await request.json();
  const { password } = body;

  if (!password) {
    return NextResponse.json({ error: "请输入密码" }, { status: 400 });
  }

  const valid = await verifyPassword(ledger.passwordHash, password);
  if (!valid) {
    return NextResponse.json({ error: "密码错误" }, { status: 401 });
  }

  const token = generateToken(id);

  return NextResponse.json({ token });
}
