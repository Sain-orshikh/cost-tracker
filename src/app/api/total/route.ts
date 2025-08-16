import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import type { Settings } from "@/lib/types"

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db("expense-tracker")

    const settings = await db.collection<Settings>("settings").findOne({})

    if (!settings) {
      // Return default settings if none exist
      return NextResponse.json({
        totalAmount: 0,
        currency: "USD",
        updatedAt: new Date(),
      })
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error fetching total:", error)
    return NextResponse.json({ error: "Failed to fetch total" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { totalAmount, currency } = body

    if (totalAmount === undefined || !currency) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("expense-tracker")

    const settings: Settings = {
      totalAmount: Number.parseFloat(totalAmount),
      currency,
      updatedAt: new Date(),
    }

    await db.collection("settings").updateOne(
      {},
      { $set: settings },
      { upsert: true }
    );

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error updating total:", error)
    return NextResponse.json({ error: "Failed to update total" }, { status: 500 })
  }
}
