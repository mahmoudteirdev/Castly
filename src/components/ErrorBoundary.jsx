import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <div style={{ background: 'var(--color-surface)', padding: 24, border: '1px solid var(--color-divider)', textAlign: 'center' }}>
          <p className="text-muted" style={{ margin: '0 0 12px', fontSize: 'var(--text-base)' }}>
            {this.props.message || 'Could not load this view. Please try again.'}
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              this.setState({ hasError: false });
              if (typeof this.props.onReset === 'function') this.props.onReset();
            }}
          >
            {this.props.retryLabel || 'Retry'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
