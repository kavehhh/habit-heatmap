import { NextResponse } from "next/server"
import { recomputeAllStats } from "@/lib/stats"

export async function POST() {
  try {
    const result = await recomputeAllStats()

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to recompute stats" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Recomputed stats for ${result.count} habits`,
    })
  } catch (error) {
    console.error("Error recomputing stats:", error)
    return NextResponse.json(
      { success: false, error: "Failed to recompute stats" },
      { status: 500 }
    )
  }
}
