import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("expense-tracker");
    const settingsArr = await db.collection("settings").find({}).toArray();
    // If no settings exist, return defaults for both account types
    if (!settingsArr.length) {
      return NextResponse.json([
        { totalAmount: 0, currency: "USD", updatedAt: new Date(), accountType: "cash" },
        { totalAmount: 0, currency: "USD", updatedAt: new Date(), accountType: "digital" }
      ]);
    }
    return NextResponse.json(settingsArr);
  } catch (error) {
    console.error("Error fetching totals:", error);
    return NextResponse.json({ error: "Failed to fetch totals" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { totalAmount, currency, accountType } = body;
    if (totalAmount === undefined || !currency || !accountType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const client = await clientPromise;
    const db = client.db("expense-tracker");
    const settings = {
      totalAmount: Number.parseFloat(totalAmount),
      currency,
      updatedAt: new Date(),
      accountType,
    };
    await db.collection("settings").updateOne(
      { accountType },
      { $set: settings },
      { upsert: true }
    );
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating total:", error);
    return NextResponse.json({ error: "Failed to update total" }, { status: 500 });
  }
}
