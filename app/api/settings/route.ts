import { NextResponse } from "next/server"
import { initializeDatabase, getAsync, runAsync } from "@/lib/db/sqlite"

const DEFAULT_USER_ID = "guest"

export async function GET() {
  await initializeDatabase()
  const user = await getAsync(`SELECT id, notification_preferences, timezone FROM users WHERE id = ?`, [
    DEFAULT_USER_ID,
  ])
  if (!user) {
    return NextResponse.json(
      {
        id: DEFAULT_USER_ID,
        notification_preferences: {
          email: true,
          calendar: true,
          push: false,
        },
        timezone: "UTC",
      },
      { status: 200 },
    )
  }
  let prefs: any = {}
  try {
    prefs = user.notification_preferences ? JSON.parse(user.notification_preferences) : {}
  } catch {
    prefs = {}
  }
  return NextResponse.json(
    {
      id: user.id,
      notification_preferences: {
        email: prefs.email ?? true,
        calendar: prefs.calendar ?? true,
        push: prefs.push ?? false,
      },
      timezone: user.timezone || "UTC",
    },
    { status: 200 },
  )
}

export async function PUT(request: Request) {
  await initializeDatabase()
  const body = await request.json()
  const { notification_preferences, timezone } = body || {}

  await runAsync(
    `
    INSERT INTO users (id, name, email, notification_preferences, timezone)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      notification_preferences = excluded.notification_preferences,
      timezone = excluded.timezone
  `,
    [
      DEFAULT_USER_ID,
      "Guest User",
      "guest@deadline.ai",
      JSON.stringify(notification_preferences || { email: true, calendar: true, push: false }),
      timezone || "UTC",
    ],
  )

  return NextResponse.json({ success: true }, { status: 200 })
}

