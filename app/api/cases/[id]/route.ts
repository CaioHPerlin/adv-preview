import { db } from "@/lib/db";
import { cases } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const { clientName, phone, processNumber, folderNumber, notes } = body;

  if (!clientName?.trim()) {
    return NextResponse.json(
      { error: "clientName is required" },
      { status: 400 },
    );
  }

  const [row] = await db
    .update(cases)
    .set({
      clientName: clientName.trim(),
      phone: (phone ?? "").trim(),
      processNumber: (processNumber ?? "").trim(),
      folderNumber: (folderNumber ?? "").trim(),
      notes: (notes ?? "").trim(),
      updatedAt: new Date(),
    })
    .where(eq(cases.id, id))
    .returning();

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: row.id,
    clientName: row.clientName,
    phone: row.phone,
    processNumber: row.processNumber,
    folderNumber: row.folderNumber,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const [row] = await db
    .delete(cases)
    .where(eq(cases.id, id))
    .returning({ id: cases.id });

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
