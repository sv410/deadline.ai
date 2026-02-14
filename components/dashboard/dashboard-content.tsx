"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "./dashboard-header"
import { DeadlineList } from "./deadline-list"
import { DeadlineStats } from "./deadline-stats"
import { AddDeadlineDialog } from "./add-deadline-dialog"
import { CalendarView } from "./calendar-view"
import type { Deadline, Profile } from "@/lib/types"
import type { User } from "@supabase/supabase-js"
import { LayoutDashboard, Calendar, BarChart3, BellRing, Smartphone, X } from "lucide-react"
import { toast } from "sonner"

type ViewMode = "list" | "calendar" | "analytics"

interface DashboardContentProps {
  user: User | null
  profile: Profile | null
  initialDeadlines: Deadline[]
}

export function DashboardContent({ user, profile, initialDeadlines }: DashboardContentProps) {
  const [deadlines, setDeadlines] = useState<Deadline[]>(initialDeadlines)
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const handleDeadlineAdded = (newDeadline: Deadline) => {
    setDeadlines([...deadlines, newDeadline])
  }

  const triggerTestAlarm = () => {
    // Check for notification permission
    if ("Notification" in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          new Notification("deadline.ai ALARM", {
            body: "ALARM: You have a deadline to finish the things!",
            icon: "/icon.svg",
          })
        }
      })
    }
    
    // Play a sound
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3")
    audio.play().catch(e => console.log("Audio play failed:", e))
    
    toast.success("Alarm Triggered!", {
      description: "You have a deadline to finish the things!",
      duration: 5000,
    })
  }

  const handleDeadlineUpdated = (updatedDeadline: Deadline) => {
    setDeadlines(deadlines.map((d) => (d.id === updatedDeadline.id ? updatedDeadline : d)))
  }

  const handleDeadlineDeleted = (deletedId: string) => {
    setDeadlines(deadlines.filter((d) => d.id !== deletedId))
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar for Mobile */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsSidebarOpen(false)}>
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-zinc-950 border-r border-orange-500/20 p-6 flex flex-col gap-8 shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between">
              <Logo />
              <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            
            <nav className="flex flex-col gap-2">
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                className="justify-start gap-3 rounded-xl h-12"
                onClick={() => { setViewMode("list"); setIsSidebarOpen(false); }}
              >
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </Button>
              <Button
                variant={viewMode === "calendar" ? "default" : "ghost"}
                className="justify-start gap-3 rounded-xl h-12"
                onClick={() => { setViewMode("calendar"); setIsSidebarOpen(false); }}
              >
                <Calendar className="h-5 w-5" />
                Calendar
              </Button>
              <Button
                variant={viewMode === "analytics" ? "default" : "ghost"}
                className="justify-start gap-3 rounded-xl h-12"
                onClick={() => { setViewMode("analytics"); setIsSidebarOpen(false); }}
              >
                <BarChart3 className="h-5 w-5" />
                Analytics
              </Button>
            </nav>

            <div className="mt-auto p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex flex-col gap-3">
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm">
                <BellRing className="h-4 w-4" />
                Alarm System
              </div>
              <p className="text-xs text-gray-400">Test your mobile-synced alarm here.</p>
              <Button 
                className="w-full bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-xl h-10"
                onClick={triggerTestAlarm}
              >
                Test Alarm
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashboardHeader user={user} profile={profile} onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto container mx-auto px-4 py-8">
          <div className="flex flex-col gap-8">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Welcome back, <span className="text-orange-500">{profile?.full_name || user?.email?.split('@')[0] || 'Guest'}</span>
                </h1>
                <p className="text-gray-400 mt-1">Here's what's happening with your deadlines today.</p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="hidden md:flex gap-2 rounded-xl border-orange-500/20 hover:bg-orange-500/10 hover:border-orange-500/40 text-gray-300"
                  onClick={triggerTestAlarm}
                >
                  <BellRing className="h-4 w-4 text-orange-500" />
                  Test Alarm
                </Button>
                {user && <AddDeadlineDialog userId={user.id} onDeadlineAdded={handleDeadlineAdded} />}
              </div>
            </div>

            {/* View Mode Selector - Sleek Pill Version */}
            <div className="inline-flex p-1 bg-zinc-900/50 border border-white/5 rounded-2xl w-fit">
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={`gap-2 rounded-xl px-4 transition-all ${viewMode === 'list' ? 'bg-orange-500 text-black' : 'text-gray-400 hover:text-white'}`}
              >
                <LayoutDashboard className="h-4 w-4" />
                List
              </Button>
              <Button
                variant={viewMode === "calendar" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("calendar")}
                className={`gap-2 rounded-xl px-4 transition-all ${viewMode === 'calendar' ? 'bg-orange-500 text-black' : 'text-gray-400 hover:text-white'}`}
              >
                <Calendar className="h-4 w-4" />
                Calendar
              </Button>
              <Button
                variant={viewMode === "analytics" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("analytics")}
                className={`gap-2 rounded-xl px-4 transition-all ${viewMode === 'analytics' ? 'bg-orange-500 text-black' : 'text-gray-400 hover:text-white'}`}
              >
                <BarChart3 className="h-4 w-4" />
                Analytics
              </Button>
            </div>

          {/* Content Based on View Mode */}
          {viewMode === "list" && (
            <DeadlineList
              deadlines={deadlines}
              onDeadlineUpdated={handleDeadlineUpdated}
              onDeadlineDeleted={handleDeadlineDeleted}
              readOnly={!user}
            />
          )}

          {viewMode === "calendar" && <CalendarView deadlines={deadlines} />}

          {viewMode === "analytics" && <DeadlineStats deadlines={deadlines} />}
        </div>
      </div>
    </div>
  )
}
