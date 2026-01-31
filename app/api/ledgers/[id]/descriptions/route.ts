import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { verifyLedgerAccess } from "@/app/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const access = await verifyLedgerAccess(id, request);
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }

  const descriptions = await prisma.$queryRaw<
    { description: string; count: bigint }[]
  >`
    SELECT description, COUNT(*) as count
    FROM entries
    WHERE ledgerId = ${id}
    GROUP BY description
    ORDER BY count DESC, MAX(createdAt) DESC
    LIMIT 50
  `;

  return NextResponse.json(
    descriptions.map((d) => ({
      description: d.description,
      count: Number(d.count),
    }))
  );
}
