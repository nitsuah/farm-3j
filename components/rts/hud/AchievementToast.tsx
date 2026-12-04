import React from 'react';

import type { Achievement } from '../game/achievements';

// Achievement unlock toast
export const AchievementToast: React.FC<{ achievementToast: Achievement }> = ({
  achievementToast,
}) => (
  <div
    style={{
      position: 'fixed',
      bottom: '5.5rem',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 200,
      background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)',
      border: '1.5px solid #a855f7',
      borderRadius: '0.75rem',
      padding: '0.6rem 1.2rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
      boxShadow: '0 4px 24px rgba(168,85,247,0.5)',
      pointerEvents: 'none',
      animation: 'fadeInUp 0.3s ease',
    }}
  >
    <span style={{ fontSize: '1.4rem' }}>{achievementToast.emoji}</span>
    <div>
      <div
        style={{
          fontSize: '0.6rem',
          color: '#c4b5fd',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontWeight: 700,
        }}
      >
        Achievement Unlocked
      </div>
      <div
        style={{
          fontSize: '0.85rem',
          color: '#f5f3ff',
          fontWeight: 700,
        }}
      >
        {achievementToast.name}
      </div>
      <div style={{ fontSize: '0.65rem', color: '#ddd6fe' }}>
        {achievementToast.description}
      </div>
    </div>
  </div>
);
