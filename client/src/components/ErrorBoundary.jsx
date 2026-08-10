import React, { Component } from 'react';
import ErrorState from './ErrorState';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
          <ErrorState 
            title="Application Error" 
            message={this.state.error?.toString() || "Something went wrong while rendering the application."} 
            onRetry={() => window.location.reload()} 
          />
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
