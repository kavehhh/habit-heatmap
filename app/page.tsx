import { getHabits } from "@/server-actions/habits"
import { HabitCard } from "@/components/habit-card"
import { CreateHabitForm } from "@/components/create-habit-form"
import { RecomputeStatsButton } from "@/components/recompute-stats-button"

export default async function DashboardPage() {
  const result = await getHabits()
  const habits = result.habits || []

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">Habit Heatmap</h1>
          <p className="text-muted-foreground mt-2">
            Track your habits and build consistency
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <CreateHabitForm />
          <RecomputeStatsButton />
        </div>
      </div>

      {habits.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            No habits yet. Create your first habit to get started!
          </p>
          <CreateHabitForm />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {habits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}
    </div>
  )
}
