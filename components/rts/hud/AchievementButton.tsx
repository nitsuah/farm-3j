import React from 'react';

export const AchievementButton: React.FC<{
  achievementPanelOpen: boolean;
  setAchievementPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
}> = ({ achievementPanelOpen, setAchievementPanelOpen }) => (
  <button
    onClick={() => setAchievementPanelOpen(o => !o)}
    className="portrait:top-24!"
    style={{
      position: 'fixed',
      top: '3.5rem',
      right: '0.5rem',
      zIndex: 150,
      background: achievementPanelOpen
        ? 'rgba(109,40,217,0.9)'
        : 'rgba(30,27,75,0.85)',
      border: '1.5px solid #7c3aed',
      borderRadius: '0.5rem',
      color: '#c4b5fd',
      fontSize: '1.1rem',
      padding: '0.3rem 0.5rem',
      cursor: 'pointer',
      lineHeight: 1,
    }}
    title="Achievements"
    aria-label="Achievements"
  >
    🏆
  </button>
);
