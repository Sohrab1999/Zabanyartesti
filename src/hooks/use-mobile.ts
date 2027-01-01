import * as React from "react"

const MOBILE_BREAKPOINT = 768

function subscribeMobile(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {}
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", onStoreChange)
  return () => mql.removeEventListener("change", onStoreChange)
}

function getMobileSnapshot(): boolean {
  return typeof window !== "undefined" && window.innerWidth < MOBILE_BREAKPOINT
}

function getMobileServerSnapshot(): boolean {
  return false
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getMobileServerSnapshot
  )
}
