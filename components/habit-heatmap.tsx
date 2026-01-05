"use client"

import { generateHeatmapData, HeatmapDay } from "@/lib/algorithms"
import { HabitEntry } from "@prisma/client"
import { useState } from "react"

interface HabitHeatmapProps {
  entries: HabitEntry[]
  color: string
}

/**
 * Convert hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 59, g: 130, b: 246 } // Default blue
}

/**
 * Get color intensity based on completion
 * Returns a lighter version of the base color for completed days
 */
function getColorIntensity(baseColor: string, completed: boolean): string {
  if (!completed) {
    return "#ebedf0" // GitHub's empty day color
  }

  const rgb = hexToRgb(baseColor)
  // Create a lighter version (mix with white)
  const intensity = 0.4 // 40% of base color, 60% white
  const r = Math.round(rgb.r * intensity + 255 * (1 - intensity))
  const g = Math.round(rgb.g * intensity + 255 * (1 - intensity))
  const b = Math.round(rgb.b * intensity + 255 * (1 - intensity))

  return `rgb(${r}, ${g}, ${b})`
}

/**
 * Format date for display
 */
function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

/**
 * Get day of week (0 = Sunday, 6 = Saturday)
 */
function getDayOfWeek(dateStr: string): number {
  const date = new Date(dateStr + "T00:00:00") // Ensure consistent timezone
  return date.getDay()
}

/**
 * Group days by week for GitHub-style layout
 * Weeks run Sunday to Saturday
 */
function groupByWeek(days: HeatmapDay[]): HeatmapDay[][] {
  if (days.length === 0) return []

  const weeks: HeatmapDay[][] = []
  let currentWeek: HeatmapDay[] = []
  
  // Get the first day's day of week
  const firstDayOfWeek = getDayOfWeek(days[0].date)
  
  // Add empty days at the start if the first day is not Sunday
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push({
      date: "",
      completed: false,
      count: 0,
    })
  }

  days.forEach((day) => {
    const dayOfWeek = getDayOfWeek(day.date)
    
    // If we've filled a week (7 days), start a new one
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = [day]
    } else {
      currentWeek.push(day)
    }
  })

  // Fill remaining days of the last week
  while (currentWeek.length < 7) {
    currentWeek.push({
      date: "",
      completed: false,
      count: 0,
    })
  }

  if (currentWeek.length > 0) {
    weeks.push(currentWeek)
  }

  return weeks
}

/**
 * Get month labels for the heatmap
 */
function getMonthLabels(weeks: HeatmapDay[][]): Array<{ weekIndex: number; label: string }> {
  const labels: Array<{ weekIndex: number; label: string }> = []
  const seenMonths = new Set<string>()

  weeks.forEach((week, weekIndex) => {
    // Find the first day with a date in this week
    const firstDay = week.find((day) => day.date)
    if (!firstDay) return

    const date = new Date(firstDay.date + "T00:00:00")
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`

    // Only add label if it's the first week of a month or if we haven't seen this month
    if (date.getDate() <= 7 || !seenMonths.has(monthKey)) {
      seenMonths.add(monthKey)
      labels.push({
        weekIndex,
        label: date.toLocaleDateString("en-US", { month: "short" }),
      })
    }
  })

  return labels
}

export function HabitHeatmap({ entries, color }: HabitHeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    date: string
    completed: boolean
    x: number
    y: number
  } | null>(null)

  const heatmapData = generateHeatmapData(entries)
  const weeks = groupByWeek(heatmapData)
  const monthLabels = getMonthLabels(weeks)

  const handleMouseEnter = (
    e: React.MouseEvent<HTMLDivElement>,
    day: HeatmapDay
  ) => {
    if (!day.date) return

    const rect = e.currentTarget.getBoundingClientRect()
    setTooltip({
      date: day.date,
      completed: day.completed,
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
    })
  }

  const handleMouseLeave = () => {
    setTooltip(null)
  }

  return (
    <div className="relative">
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {/* Month labels */}
          <div className="flex mb-1 text-xs text-muted-foreground h-4">
            {weeks.map((_, weekIndex) => {
              const monthLabel = monthLabels.find(
                (m) => m.weekIndex === weekIndex
              )
              return (
                <div
                  key={weekIndex}
                  className="inline-block w-[11px] text-left"
                  style={{ minWidth: "11px" }}
                >
                  {monthLabel ? (
                    <span className="pl-[3px]">{monthLabel.label}</span>
                  ) : (
                    <span className="invisible">M</span>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex gap-[3px]">
            {/* Day of week labels */}
            <div className="flex flex-col gap-[3px] mr-2 text-xs text-muted-foreground">
              <div className="h-[11px]"></div>
              <div className="h-[11px] leading-[11px]">Mon</div>
              <div className="h-[11px]"></div>
              <div className="h-[11px] leading-[11px]">Wed</div>
              <div className="h-[11px]"></div>
              <div className="h-[11px] leading-[11px]">Fri</div>
              <div className="h-[11px]"></div>
            </div>

            {/* Heatmap grid */}
            <div className="flex gap-[3px]">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-[3px]">
                  {week.map((day, dayIndex) => {
                    if (!day.date) {
                      return (
                        <div
                          key={`${weekIndex}-${dayIndex}`}
                          className="w-[11px] h-[11px] rounded-sm"
                          style={{ backgroundColor: "#ebedf0" }}
                        />
                      )
                    }

                    const bgColor = getColorIntensity(color, day.completed)
                    return (
                      <div
                        key={day.date}
                        className="w-[11px] h-[11px] rounded-sm cursor-pointer transition-all hover:ring-2 hover:ring-foreground hover:ring-offset-1 hover:scale-110"
                        style={{ backgroundColor: bgColor }}
                        onMouseEnter={(e) => handleMouseEnter(e, day)}
                        onMouseLeave={handleMouseLeave}
                        title={formatDate(day.date)}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 px-3 py-2 text-sm bg-popover border rounded shadow-lg pointer-events-none whitespace-nowrap"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform: "translateX(-50%) translateY(-100%)",
          }}
        >
          <div className="font-semibold">{formatDate(tooltip.date)}</div>
          <div className="text-muted-foreground">
            {tooltip.completed ? "Completed" : "Not completed"}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-[3px]">
          <div
            className="w-[11px] h-[11px] rounded-sm"
            style={{ backgroundColor: "#ebedf0" }}
          />
          <div
            className="w-[11px] h-[11px] rounded-sm"
            style={{ backgroundColor: getColorIntensity(color, true) }}
          />
        </div>
        <span>More</span>
      </div>
    </div>
  )
}
