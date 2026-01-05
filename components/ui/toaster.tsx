"use client"

import { Toast } from "@/components/ui/toast"
import { useToast } from "@/hooks/use-toast"

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto animate-in slide-in-from-top-full sm:slide-in-from-bottom-full fade-in-0"
        >
          <Toast
            {...toast}
            onOpenChange={(open) => {
              if (!open) dismiss(toast.id)
            }}
          />
        </div>
      ))}
    </div>
  )
}
