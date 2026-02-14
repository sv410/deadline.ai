import { NextResponse } from "next/server"
import { initializeDatabase, queryAsync } from "@/lib/db/sqlite"

export async function GET() {
  await initializeDatabase()
  const rows = await queryAsync(`SELECT id, title, description, due_date, status, priority, created_at, updated_at, completed_at, failure_reason FROM deadlines ORDER BY due_date ASC`)

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

  const past: any[] = []
  const today: any[] = []
  const future: any[] = []

  for (const d of rows) {
    const due = new Date(d.due_date)
    const item = {
      id: d.id,
      title: d.title,
      description: d.description,
      due_date: d.due_date,
      status: d.status,
      priority: d.priority,
      completed_at: d.completed_at,
      failure_reason: d.failure_reason || null,
      is_overdue: due < now && d.status !== "completed",
    }
    if (due < startOfToday) past.push(item)
    else if (due >= startOfToday && due <= endOfToday) today.push(item)
    else future.push(item)
  }

  return NextResponse.json(
    {
      past,
      today,
      future,
      counts: {
        past: past.length,
        today: today.length,
        future: future.length,
        overdue: past.filter((d) => d.status !== "completed").length,
      },
    },
    { status: 200 },
  )
}

