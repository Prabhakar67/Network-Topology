import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("ErrorBoundary caught:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;
            return (
                <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-gray-100 dark:bg-gray-900 p-6">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                        Something went wrong
                    </h2>
                    <p className="max-w-md text-center text-sm text-gray-600 dark:text-gray-400">
                        {this.state.error?.message ?? "An unexpected error occurred."}
                    </p>
                    <button
                        type="button"
                        onClick={() => this.setState({ hasError: false })}
                        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Try again
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}
