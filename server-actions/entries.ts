"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { recomputeHabitStats } from "@/lib/stats"

export async function toggleHabitEntry(habitId: string, date?: string) {
  const targetDate = date || new Date().toISOString().split('T')[0]

  try {
    // Check if entry exists
    const existing = await prisma.habitEntry.findUnique({
      where: {
        habitId_date: {
          habitId,
          date: targetDate,
        },
      },
    })

    if (existing) {
      // Toggle completion status
      const entry = await prisma.habitEntry.update({
        where: {
          id: existing.id,
        },
        data: {
          completed: !existing.completed,
        },
      })

      // Recompute stats after toggling
      await recomputeHabitStats(habitId)

      revalidatePath("/")
      revalidatePath(`/habits/${habitId}`)
      return { success: true, entry }
    } else {
      // Create new entry as completed
      const entry = await prisma.habitEntry.create({
        data: {
          habitId,
          date: targetDate,
          completed: true,
        },
      })

      // Recompute stats after creating entry
      await recomputeHabitStats(habitId)

      revalidatePath("/")
      revalidatePath(`/habits/${habitId}`)
      return { success: true, entry }
    }
  } catch (error) {
    console.error("Error toggling habit entry:", error)
    return { success: false, error: "Failed to toggle habit entry" }
  }
}

export async function updateEntryNote(entryId: string, note: string) {
  try {
    const entry = await prisma.habitEntry.update({
      where: { id: entryId },
      data: { note: note.trim() || null },
    })

    revalidatePath("/")
    revalidatePath(`/habits/${entry.habitId}`)
    return { success: true, entry }
  } catch (error) {
    console.error("Error updating entry note:", error)
    return { success: false, error: "Failed to update note" }
  }
}

export async function getHabitEntries(habitId: string, days: number = 365) {
  try {
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - days)
    const startDateStr = startDate.toISOString().split('T')[0]

    const entries = await prisma.habitEntry.findMany({
      where: {
        habitId,
        date: {
          gte: startDateStr,
        },
      },
      orderBy: { date: "asc" },
    })

    return { success: true, entries }
  } catch (error) {
    console.error("Error fetching habit entries:", error)
    return { success: false, error: "Failed to fetch entries", entries: [] }
  }
}
