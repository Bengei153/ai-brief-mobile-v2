import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State { failed: boolean; }

/** A crash in one screen shows a calm recovery screen instead of a blank white app. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State { return { failed: true }; }

  componentDidCatch(error: unknown) {
    // Kept for `adb logcat` / remote debugging; nothing is sent anywhere.
    console.error('AI Brief crashed:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="m-crash" role="alert">
        <h1 className="font-serif">Something went wrong</h1>
        <p>The app hit an unexpected problem. Your account and saved items are safe.</p>
        <button type="button" className="m-btn m-btn--solid" onClick={() => { window.location.href = '/'; }}>
          <RefreshCw size={17} aria-hidden="true" />Restart AI Brief
        </button>
      </div>
    );
  }
}
