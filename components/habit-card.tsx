"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toggleHabitEntry } from "@/server-actions/entries"
import { CheckCircle2, Circle, Loader2 } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

interface HabitCardProps {
  habit: {
    id: string
    name: string
    color: string
    entries: Array<{
      completed: boolean
    }>
    stats: {
      currentStreak: number
      bestStreak: number
      completionRate30d: number
    } | null
  }
}

export function HabitCard({ habit }: HabitCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isToggling, setIsToggling] = useState(false)
  const [optimisticCompleted, setOptimisticCompleted] = useState<boolean | null>(null)
  const todayEntry = habit.entries[0]
  const isCompletedToday = optimisticCompleted !== null ? optimisticCompleted : (todayEntry?.completed ?? false)

  const handleToggle = async () => {
    const newState = !isCompletedToday
    setOptimisticCompleted(newState)
    setIsToggling(true)

    try {
      const result = await toggleHabitEntry(habit.id)
      if (result.success) {
        toast({
          title: newState ? "Habit completed!" : "Habit unchecked",
          description: `"${habit.name}" has been ${newState ? "marked as complete" : "unchecked"} for today.`,
        })
        router.refresh()
      } else {
        // Revert optimistic update on error
        setOptimisticCompleted(null)
        toast({
          title: "Error",
          description: result.error || "Failed to update habit entry",
          variant: "destructive",
        })
      }
    } catch (error) {
      setOptimisticCompleted(null)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsToggling(false)
    }
  }

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <div
              className="h-4 w-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: habit.color }}
            />
            <span className="truncate">{habit.name}</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggle}
            disabled={isToggling}
            className={`transition-all ${isCompletedToday ? "text-green-600 hover:text-green-700" : "hover:text-foreground"}`}
          >
            {isToggling ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isCompletedToday ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm">
          <div className="space-y-1 flex-1">
            {habit.stats ? (
              <>
                <div className="text-muted-foreground">
                  <span className="font-semibold text-foreground">{habit.stats.currentStreak}</span> day streak
                </div>
                <div className="text-muted-foreground">
                  Best: <span className="font-semibold text-foreground">{habit.stats.bestStreak}</span> days
                </div>
                <div className="text-muted-foreground">
                  30-day: <span className="font-semibold text-foreground">
                    {Math.round(habit.stats.completionRate30d * 100)}%
                  </span>
                </div>
              </>
            ) : (
              <div className="text-xs text-muted-foreground">
                No stats yet. Click "Recompute Stats" to calculate.
              </div>
            )}
          </div>
          <Link href={`/habits/${habit.id}`} className="flex-shrink-0">
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              View Details
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
