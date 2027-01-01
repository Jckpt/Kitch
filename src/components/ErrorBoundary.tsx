import { IconAlertTriangle } from "@tabler/icons-react"
import React from "react"

import { cn } from "../lib/util"

type Props = {
  children: React.ReactNode
  className?: string
  // Changing this value clears the error, e.g. after switching tabs
  resetKey?: string
}

type State = { hasError: boolean }

// Without a boundary React unmounts everything and the popup shrinks to nothing
class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Popup crashed:", error, info.componentStack)
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false })
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div
        role="alert"
        className={cn(
          "flex select-none flex-col items-center justify-center gap-3 bg-neutral-900 text-gray-400",
          this.props.className
        )}>
        <IconAlertTriangle className="h-12 w-12" />
        <p>Something went wrong</p>
      </div>
    )
  }
}

export default ErrorBoundary
