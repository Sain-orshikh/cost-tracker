import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function DELETE() {
  try {
    const client = await clientPromise;
    const db = client.db("expense-tracker");
    await db.collection("expenses").deleteMany({});
    await db.collection("settings").deleteMany({});
    await db.collection("settings").insertOne({
      totalAmount: 0,
      currency: "Yuan",
      accountType: "cash",
      updatedAt: new Date(),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error instanceof Error ? error.message : "Unknown error") }, { status: 500 });
  }
}
