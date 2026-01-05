import { redirect } from "next/navigation"
import { CreateHabitForm } from "@/components/create-habit-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function NewHabitPage() {
  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Link href="/">
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Create New Habit</h1>
        <div className="border rounded-lg p-6">
          <CreateHabitForm />
        </div>
      </div>
    </div>
  )
}
