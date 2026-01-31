import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const tokenStore = new Map<string, { ledgerId: string; expiresAt: number }>();

export function generateToken(ledgerId: string): string {
  const token = crypto.randomBytes(32).toString("hex");
  tokenStore.set(token, {
    ledgerId,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  });
  return token;
}

export function validateToken(
  token: string | null,
  ledgerId: string
): boolean {
  if (!token) return false;
  const entry = tokenStore.get(token);
  if (!entry) return false;
  if (entry.ledgerId !== ledgerId) return false;
  if (Date.now() > entry.expiresAt) {
    tokenStore.delete(token);
    return false;
  }
  return true;
}

export async function verifyLedgerAccess(
  ledgerId: string,
  request: Request
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const ledger = await prisma.ledger.findUnique({
    where: { id: ledgerId },
    select: { passwordHash: true },
  });

  if (!ledger) {
    return { ok: false, status: 404, message: "账本不存在" };
  }

  if (!ledger.passwordHash) {
    return { ok: true };
  }

  const token = request.headers.get("X-Ledger-Token");
  if (!validateToken(token, ledgerId)) {
    return { ok: false, status: 401, message: "请先验证账本密码" };
  }

  return { ok: true };
}

export async function verifyPassword(
  passwordHash: string,
  password: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}
