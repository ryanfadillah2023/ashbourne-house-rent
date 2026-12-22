import { Component } from "react";

// Shows a recovery message instead of a blank page when rendering fails, for example when a
// browser extension or Chrome's page translation has changed the DOM under React.
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="text-xl font-semibold text-zinc-50">Something went wrong on this page</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Reload the page to continue. If you are using the browser's translate feature, turning it off can help.
        </p>
        <button className="btn-primary mt-6" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
