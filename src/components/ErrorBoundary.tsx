import React from 'react';
import { LoadError } from './LoadError';

interface ErrorBoundaryProps {
  /** The route: a new value clears the error, so moving to another screen shows that screen. */
  resetKey: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  key: string;
  failed: boolean;
}

/**
 * Catches a screen that fails while rendering, for example on an answer whose content is not what the
 * contract says, and shows "Could not reach the server." with Try again instead of a blank page
 * (specs/stage-2.md section 4.7). Try again mounts the screen again, which loads its data again.
 * React itself reports the error in the console.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { key: this.props.resetKey, failed: false };

  static getDerivedStateFromProps(props: ErrorBoundaryProps, state: ErrorBoundaryState) {
    return props.resetKey === state.key ? null : { key: props.resetKey, failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  private retry = () => this.setState({ failed: false });

  render() {
    if (this.state.failed) return <LoadError headingLevel={1} onRetry={this.retry} />;
    return this.props.children;
  }
}
