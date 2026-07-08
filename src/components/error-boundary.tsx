import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  /** Optional custom fallback UI. */
  fallback?: ReactNode;
  /** Short label describing the wrapped section, used in the default fallback. */
  label?: string;
}

interface State {
  hasError: boolean;
}

/**
 * Catches render/runtime errors in a subtree and shows a graceful fallback
 * instead of crashing the whole page. Wrap critical flows (cart, checkout).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    reportLovableError(error, { componentStack: info.componentStack });
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
        <h2 className="font-display text-2xl">Something went wrong</h2>
        <p className="text-sm text-muted-foreground">
          We hit an unexpected error{this.props.label ? ` in ${this.props.label}` : ""}.
          You can try again.
        </p>
        <Button className="rounded-full" onClick={this.handleReset}>
          Try again
        </Button>
      </div>
    );
  }
}
