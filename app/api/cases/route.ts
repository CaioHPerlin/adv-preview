import { db } from "@/lib/db";
import { cases } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const rows = await db.select().from(cases).orderBy(desc(cases.createdAt));

  return NextResponse.json(
    rows.map((r) => ({
      id: r.id,
      clientName: r.clientName,
      phone: r.phone,
      processNumber: r.processNumber,
      folderNumber: r.folderNumber,
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
  );
}

export async function POST(request: Request) {
  const body = await request.json();
  const { clientName, phone, processNumber, folderNumber, notes } = body;

  if (!clientName?.trim()) {
    return NextResponse.json(
      { error: "clientName is required" },
      { status: 400 },
    );
  }

  const [row] = await db
    .insert(cases)
    .values({
      clientName: clientName.trim(),
      phone: (phone ?? "").trim(),
      processNumber: (processNumber ?? "").trim(),
      folderNumber: (folderNumber ?? "").trim(),
      notes: (notes ?? "").trim(),
    })
    .returning();

  return NextResponse.json(
    {
      id: row.id,
      clientName: row.clientName,
      phone: row.phone,
      processNumber: row.processNumber,
      folderNumber: row.folderNumber,
      notes: row.notes,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    },
    { status: 201 },
  );
}
