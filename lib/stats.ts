"use server"

import { prisma } from "@/lib/db"
import {
  calculateCurrentStreak,
  calculateBestStreak,
  calculateCompletionRate30d,
} from "@/lib/algorithms"

/**
 * Recompute stats for a single habit
 */
export async function recomputeHabitStats(habitId: string) {
  try {
    const habit = await prisma.habit.findUnique({
      where: { id: habitId },
      include: {
        entries: true,
      },
    })

    if (!habit) {
      return { success: false, error: "Habit not found" }
    }

    const currentStreak = calculateCurrentStreak(habit.entries)
    const bestStreak = calculateBestStreak(habit.entries)
    const completionRate30d = calculateCompletionRate30d(habit.entries)

    // Upsert stats
    await prisma.habitStats.upsert({
      where: { habitId: habit.id },
      create: {
        habitId: habit.id,
        currentStreak,
        bestStreak,
        completionRate30d,
        lastComputedAt: new Date(),
      },
      update: {
        currentStreak,
        bestStreak,
        completionRate30d,
        lastComputedAt: new Date(),
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Error recomputing habit stats:", error)
    return { success: false, error: "Failed to recompute stats" }
  }
}

/**
 * Recompute stats for all active habits
 */
export async function recomputeAllStats() {
  try {
    const habits = await prisma.habit.findMany({
      where: { isArchived: false },
      include: {
        entries: true,
      },
    })

    for (const habit of habits) {
      const currentStreak = calculateCurrentStreak(habit.entries)
      const bestStreak = calculateBestStreak(habit.entries)
      const completionRate30d = calculateCompletionRate30d(habit.entries)

      await prisma.habitStats.upsert({
        where: { habitId: habit.id },
        create: {
          habitId: habit.id,
          currentStreak,
          bestStreak,
          completionRate30d,
          lastComputedAt: new Date(),
        },
        update: {
          currentStreak,
          bestStreak,
          completionRate30d,
          lastComputedAt: new Date(),
        },
      })
    }

    return { success: true, count: habits.length }
  } catch (error) {
    console.error("Error recomputing all stats:", error)
    return { success: false, error: "Failed to recompute stats" }
  }
}
