import { NextResponse } from "next/server"
import { initializeDatabase, runAsync } from "@/lib/db/sqlite"

export async function POST(request: Request) {
  await initializeDatabase()
  const { deadlineId, reason } = await request.json()

  if (!deadlineId || !reason) {
    return NextResponse.json({ error: "deadlineId and reason are required" }, { status: 400 })
  }

  await runAsync(
    `UPDATE deadlines 
     SET failure_reason = ?, status = CASE WHEN status = 'completed' THEN status ELSE 'missed' END, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [reason, deadlineId],
  )

  return NextResponse.json({ success: true })
}

