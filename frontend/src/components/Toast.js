/**
 * components/Toast.js
 * Lightweight toast notification component.
 * Usage: <Toast message="Saved!" type="success" onClose={() => setToast(null)} />
 */

import React, { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  return (
    <div className={`toast toast-${type}`}>
      <span>{type === 'success' ? '✅' : '❌'}</span> {message}
    </div>
  );
}
