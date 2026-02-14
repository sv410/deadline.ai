import { NextRequest, NextResponse } from "next/server"

// GET - Return mock analytics data (no backend required)
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId")
    const days = parseInt(request.nextUrl.searchParams.get("days") || "30")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Return mock data - frontend works without backend
    const mockAnalytics = []
    const summary = {
      totalCreated: 0,
      totalCompleted: 0,
      totalMissed: 0,
      avgCompletionRate: 0,
      bestDay: null,
      worstDay: null,
      peakHour: null,
      averageFocusScore: 0,
      totalWorkMinutes: 0,
    }

    return NextResponse.json({
      analytics: mockAnalytics,
      summary,
      period: { days, startDate: new Date().toISOString().split("T")[0], endDate: new Date().toISOString().split("T")[0] },
    })
  } catch (error) {
    console.error("Analytics GET error:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}

// POST - Log daily productivity data (returns success without backend)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!body.userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Return success without actually storing data
    return NextResponse.json({
      success: true,
      analytics: { ...body, id: Date.now() },
      pointsEarned: 0,
    })
  } catch (error) {
    console.error("Analytics POST error:", error)
    return NextResponse.json({ error: "Failed to log analytics" }, { status: 500 })
  }
}

// PUT - Update analytics (returns success without backend)
export async function PUT(request: NextRequest) {
  try {
    const { analyticsId, ...updates } = await request.json()

    if (!analyticsId) {
      return NextResponse.json({ error: "Analytics ID is required" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Analytics PUT error:", error)
    return NextResponse.json({ error: "Failed to update analytics" }, { status: 500 })
  }
}
  } catch (error) {
    console.error("Analytics PUT error:", error)
    return NextResponse.json({ error: "Failed to update analytics" }, { status: 500 })
  }
}
