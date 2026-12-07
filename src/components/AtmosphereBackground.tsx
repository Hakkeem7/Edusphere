import React from 'react';

export const AtmosphereBackground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--background)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Ambient Sky Gradient Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Soft morning sky glow / midnight nebula glow top left */}
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#38BDF8]/20 blur-3xl animate-cloud-float"
          aria-hidden="true"
        />
        {/* Gentle sunlit azure glow top right */}
        <div
          className="absolute top-10 -right-20 w-[500px] h-[500px] rounded-full bg-[#0284C7]/20 blur-[100px] animate-cloud-float-reverse"
          aria-hidden="true"
        />
        {/* Bottom horizon mist */}
        <div
          className="absolute -bottom-40 left-1/3 w-[600px] h-80 rounded-full bg-[var(--background-secondary)]/50 blur-3xl animate-cloud-float"
          aria-hidden="true"
        />
        {/* Grid texture overlay */}
        <div
          className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
};
