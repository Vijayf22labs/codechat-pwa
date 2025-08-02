import React from "react";
import { ErrorBoundary as ReactErrorBoundary } from "react-error-boundary";
import ErrorPage from "../pages/ErrorPage"; // Import the ErrorPage component

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

const ErrorFallback = ({ error }: { error: Error }) => {
  return <ErrorPage error={error} />; // Directly render ErrorPage
};

const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({ children }) => {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => window.location.reload()}
      onError={(error, info) => {
        console.error("Error caught by boundary:", error);
        console.error("Component stack:", info?.componentStack);
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
};

export default ErrorBoundary;
