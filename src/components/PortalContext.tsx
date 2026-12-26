import { createContext, useContext } from "react"

const PortalContext = createContext<HTMLElement | undefined>(undefined)

export const PortalProvider = PortalContext.Provider

export function usePortalTarget(): HTMLElement | undefined {
  return useContext(PortalContext)
}
