"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateHabit } from "@/server-actions/habits"

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#84cc16", // lime
]

interface UpdateHabitFormProps {
  habit: {
    id: string
    name: string
    color: string
    isArchived: boolean
  }
}

export function UpdateHabitForm({ habit }: UpdateHabitFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [name, setName] = useState(habit.name)
  const [selectedColor, setSelectedColor] = useState(habit.color)
  const [isArchived, setIsArchived] = useState(habit.isArchived)
  const [errors, setErrors] = useState<{ name?: string }>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Client-side validation
    if (!name || name.trim().length === 0) {
      setErrors({ name: "Habit name is required" })
      return
    }
    
    if (name.length > 100) {
      setErrors({ name: "Habit name must be less than 100 characters" })
      return
    }

    setIsSubmitting(true)
    setErrors({})

    const formData = new FormData()
    formData.append("id", habit.id)
    formData.append("name", name)
    formData.append("color", selectedColor)
    formData.append("isArchived", isArchived.toString())

    try {
      const result = await updateHabit(formData)
      
      if (result.success) {
        toast({
          title: "Habit updated",
          description: `"${name}" has been updated successfully.`,
        })
        router.push(`/habits/${habit.id}`)
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update habit",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Habit Details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Habit Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setErrors({})
              }}
              placeholder="e.g., Exercise, Read, Meditate"
              required
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`h-8 w-8 rounded-full border-2 transition-all ${
                    selectedColor === color
                      ? "border-foreground scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isArchived}
                onChange={(e) => setIsArchived(e.target.checked)}
                className="rounded"
              />
              Archive this habit
            </Label>
            <p className="text-sm text-muted-foreground">
              Archived habits are hidden from the dashboard but can be restored later.
            </p>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
