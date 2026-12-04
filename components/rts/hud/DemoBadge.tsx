import React from 'react';

// Demo mode indicator
export const DemoBadge: React.FC = () => (
  <div
    style={{
      position: 'fixed',
      top: '0.4rem',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 200,
      background: 'rgba(109,40,217,0.85)',
      border: '1.5px solid #a78bfa',
      borderRadius: '1rem',
      color: '#ddd6fe',
      fontSize: '0.75rem',
      fontWeight: 700,
      padding: '0.2rem 0.75rem',
      letterSpacing: 1,
      pointerEvents: 'none',
    }}
  >
    🤖 DEMO MODE — AI is playing
  </div>
);
