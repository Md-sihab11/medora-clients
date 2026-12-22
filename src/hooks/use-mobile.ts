import * as React from "react"

const MOBILE_BREAKPOINT = 768

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

const getSnapshot = () => window.innerWidth < MOBILE_BREAKPOINT
const getServerSnapshot = () => false

export function useIsMobile() {
  // useSyncExternalStore avoids the setState-in-effect pattern: the first
  // client render matches the server snapshot, then React re-renders with the
  // real viewport width if it differs.
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
