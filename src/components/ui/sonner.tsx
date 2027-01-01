"use client"

import { Toaster as Sonner, ToasterProps } from "sonner"
import { useIsDark } from "@/lib/theme-store"

const Toaster = ({ ...props }: ToasterProps) => {
  const dark = useIsDark()

  return (
    <Sonner
      theme={dark ? "dark" : "light"}
      className="toaster group"
      mobileOffset={{
        bottom: "calc(4.75rem + env(safe-area-inset-bottom, 0px))",
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
