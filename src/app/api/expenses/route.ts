import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("expense-tracker");
    const expenses = await db.collection("expenses")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json(expenses);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, currency, type, accountType } = body;
    if (!amount || !currency || !type || !accountType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const client = await clientPromise;
    const db = client.db("expense-tracker");
    const expense = {
      amount: Number.parseFloat(amount),
      currency,
      type,
      accountType,
      createdAt: new Date(),
    };
    const result = await db.collection("expenses").insertOne(expense);
    return NextResponse.json({
      ...expense,
      _id: result.insertedId.toString(),
    });
  } catch (error) {
    console.error("Error creating expense:", error);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
