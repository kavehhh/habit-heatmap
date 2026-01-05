import { HabitEntry } from '@prisma/client'

export interface HeatmapDay {
  date: string
  completed: boolean
  count: number
}

/**
 * Get previous day in YYYY-MM-DD format
 */
function getPreviousDay(dateStr: string): string {
  const date = new Date(dateStr)
  date.setDate(date.getDate() - 1)
  return date.toISOString().split('T')[0]
}

/**
 * Calculate current streak for a habit
 * Streak continues if habit was completed today or yesterday
 * A streak is consecutive days, so we need to check for consecutive completion
 */
export function calculateCurrentStreak(entries: HabitEntry[]): number {
  const sorted = entries
    .filter(e => e.completed)
    .sort((a, b) => b.date.localeCompare(a.date)) // Descending (most recent first)
  
  if (sorted.length === 0) return 0
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = today.toISOString().split('T')[0]
  const yesterdayStr = getPreviousDay(todayStr)
  
  // If the most recent completed entry is not today or yesterday, streak is 0
  const mostRecent = sorted[0]
  if (mostRecent.date !== todayStr && mostRecent.date !== yesterdayStr) {
    return 0
  }
  
  // Start counting from the most recent day
  let streak = 1
  let expectedDate = getPreviousDay(mostRecent.date)
  
  // Count consecutive days going backwards
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].date === expectedDate) {
      streak++
      expectedDate = getPreviousDay(sorted[i].date)
    } else {
      // Gap found, streak is broken
      break
    }
  }
  
  return streak
}

/**
 * Calculate best streak for a habit
 */
export function calculateBestStreak(entries: HabitEntry[]): number {
  const sorted = entries
    .filter(e => e.completed)
    .sort((a, b) => a.date.localeCompare(b.date)) // Ascending
  
  if (sorted.length === 0) return 0
  
  let maxStreak = 0
  let currentStreak = 1
  
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date)
    const currDate = new Date(sorted[i].date)
    const daysDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysDiff === 1) {
      currentStreak++
    } else {
      maxStreak = Math.max(maxStreak, currentStreak)
      currentStreak = 1
    }
  }
  
  return Math.max(maxStreak, currentStreak)
}

/**
 * Calculate 30-day completion rate
 * Counts completed entries in the last 30 days (including today)
 */
export function calculateCompletionRate30d(entries: HabitEntry[]): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(today.getDate() - 29) // 30 days including today
  
  const dateStr = thirtyDaysAgo.toISOString().split('T')[0]
  const todayStr = today.toISOString().split('T')[0]
  
  const relevantEntries = entries.filter(
    e => e.date >= dateStr && e.date <= todayStr && e.completed
  )
  
  const completedCount = relevantEntries.length
  const totalDays = 30 // Fixed 30-day window
  
  return Math.min(completedCount / totalDays, 1.0) // Cap at 100%
}

/**
 * Generate heatmap data for last 365 days
 */
export function generateHeatmapData(entries: HabitEntry[]): HeatmapDay[] {
  const today = new Date()
  const data: HeatmapDay[] = []
  
  // Generate last 365 days
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    
    const entry = entries.find(e => e.date === dateStr)
    
    data.push({
      date: dateStr,
      completed: entry?.completed ?? false,
      count: entry?.completed ? 1 : 0,
    })
  }
  
  return data
}
