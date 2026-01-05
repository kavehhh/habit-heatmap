"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { createHabitSchema, updateHabitSchema } from "@/lib/validations"
import { recomputeHabitStats } from "@/lib/stats"

export async function createHabit(formData: FormData) {
  const rawData = {
    name: formData.get("name") as string,
    color: formData.get("color") as string || "#3b82f6",
  }

  const validated = createHabitSchema.parse(rawData)

  try {
    const habit = await prisma.habit.create({
      data: {
        name: validated.name,
        color: validated.color,
      },
    })

    // Initialize stats for new habit (will be 0s since no entries yet)
    await recomputeHabitStats(habit.id)

    revalidatePath("/")
    return { success: true, habit }
  } catch (error) {
    console.error("Error creating habit:", error)
    return { success: false, error: "Failed to create habit" }
  }
}

export async function updateHabit(formData: FormData) {
  const rawData = {
    id: formData.get("id") as string,
    name: formData.get("name") as string | null,
    color: formData.get("color") as string | null,
    isArchived: formData.get("isArchived") === "true" ? true : formData.get("isArchived") === "false" ? false : undefined,
  }

  const validated = updateHabitSchema.parse(rawData)

  try {
    const habit = await prisma.habit.update({
      where: { id: validated.id },
      data: {
        ...(validated.name !== undefined && { name: validated.name }),
        ...(validated.color !== undefined && { color: validated.color }),
        ...(validated.isArchived !== undefined && { isArchived: validated.isArchived }),
      },
    })

    revalidatePath("/")
    revalidatePath(`/habits/${validated.id}`)
    revalidatePath(`/habits/${validated.id}/edit`)
    return { success: true, habit }
  } catch (error) {
    console.error("Error updating habit:", error)
    return { success: false, error: "Failed to update habit" }
  }
}

export async function deleteHabit(id: string) {
  try {
    await prisma.habit.delete({
      where: { id },
    })

    revalidatePath("/")
    return { success: true }
  } catch (error) {
    console.error("Error deleting habit:", error)
    return { success: false, error: "Failed to delete habit" }
  }
}

export async function getHabits() {
  try {
    const habits = await prisma.habit.findMany({
      where: { isArchived: false },
      include: {
        entries: {
          where: {
            date: new Date().toISOString().split('T')[0],
          },
        },
        stats: true,
      },
      orderBy: { createdAt: "desc" },
    })

    return { success: true, habits }
  } catch (error) {
    console.error("Error fetching habits:", error)
    return { success: false, error: "Failed to fetch habits", habits: [] }
  }
}

export async function getHabitById(id: string) {
  try {
    // Calculate date range for last 365 days
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - 365)
    const startDateStr = startDate.toISOString().split('T')[0]

    const habit = await prisma.habit.findUnique({
      where: { id },
      include: {
        entries: {
          where: {
            date: {
              gte: startDateStr,
            },
          },
          orderBy: { date: "desc" },
        },
        stats: true,
      },
    })

    if (!habit) {
      return { success: false, error: "Habit not found", habit: null }
    }

    return { success: true, habit }
  } catch (error) {
    console.error("Error fetching habit:", error)
    return { success: false, error: "Failed to fetch habit", habit: null }
  }
}
