import { getHabitById } from "@/server-actions/habits"
import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateHabit } from "@/server-actions/habits"
import { UpdateHabitForm } from "@/components/update-habit-form"

export default async function EditHabitPage({
  params,
}: {
  params: { id: string }
}) {
  const result = await getHabitById(params.id)

  if (!result.success || !result.habit) {
    notFound()
  }

  const habit = result.habit

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Link href={`/habits/${habit.id}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Habit
        </Button>
      </Link>

      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Edit Habit</h1>
        <UpdateHabitForm habit={habit} />
      </div>
    </div>
  )
}
