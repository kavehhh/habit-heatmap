"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { RefreshCw, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function RecomputeStatsButton() {
  const router = useRouter()
  const { toast } = useToast()
  const [isRecomputing, setIsRecomputing] = useState(false)

  const handleRecompute = async () => {
    setIsRecomputing(true)
    try {
      const response = await fetch("/api/cron/recompute-stats", {
        method: "POST",
      })
      const data = await response.json()
      if (data.success) {
        toast({
          title: "Stats recomputed",
          description: data.message || "All habit statistics have been updated.",
        })
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to recompute stats",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error recomputing stats:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsRecomputing(false)
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleRecompute}
      disabled={isRecomputing}
    >
      {isRecomputing ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Recomputing...
        </>
      ) : (
        <>
          <RefreshCw className="mr-2 h-4 w-4" />
          Recompute Stats
        </>
      )}
    </Button>
  )
}
