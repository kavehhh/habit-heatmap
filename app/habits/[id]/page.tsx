import { getHabitById } from "@/server-actions/habits"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Edit } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { HabitHeatmap } from "@/components/habit-heatmap"
import { EntryNoteDialog } from "@/components/entry-note-dialog"

export default async function HabitDetailPage({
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
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/">
          <Button variant="ghost">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
        <Link href={`/habits/${habit.id}/edit`}>
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="h-6 w-6 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <h1 className="text-4xl font-bold">{habit.name}</h1>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Stats</CardTitle>
        </CardHeader>
        <CardContent>
          {habit.stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center sm:text-left">
                <div className="text-sm text-muted-foreground mb-1">Current Streak</div>
                <div className="text-2xl sm:text-3xl font-semibold">{habit.stats.currentStreak} days</div>
              </div>
              <div className="text-center sm:text-left">
                <div className="text-sm text-muted-foreground mb-1">Best Streak</div>
                <div className="text-2xl sm:text-3xl font-semibold">{habit.stats.bestStreak} days</div>
              </div>
              <div className="text-center sm:text-left">
                <div className="text-sm text-muted-foreground mb-1">30-Day Rate</div>
                <div className="text-2xl sm:text-3xl font-semibold">
                  {Math.round(habit.stats.completionRate30d * 100)}%
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No stats available yet. Click "Recompute Stats" on the dashboard to calculate.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity Heatmap</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Last 365 days of activity
          </p>
        </CardHeader>
        <CardContent>
          <HabitHeatmap entries={habit.entries} color={habit.color} />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {habit.entries.length === 0 ? (
            <p className="text-muted-foreground">No entries yet</p>
          ) : (
            <div className="space-y-2">
              {habit.entries.slice(0, 10).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {new Date(entry.date + "T00:00:00").toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span
                        className={`text-sm px-2 py-0.5 rounded-full ${
                          entry.completed
                            ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                        }`}
                      >
                        {entry.completed ? "Completed" : "Not completed"}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {entry.note}
                      </p>
                    )}
                  </div>
                  <EntryNoteDialog
                    entryId={entry.id}
                    date={entry.date}
                    currentNote={entry.note}
                    habitId={habit.id}
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
