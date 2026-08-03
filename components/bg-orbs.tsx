import React from 'react';

export function AtmosphericBgOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 select-none">
      {/* Mint Orb */}
      <div className="absolute -top-[10%] left-[5%] w-[450px] h-[450px] rounded-full bg-[rgba(167,243,208,0.30)] blur-[100px] animate-pulseSlow" />

      {/* Peach Orb */}
      <div className="absolute top-[25%] -right-[5%] w-[500px] h-[500px] rounded-full bg-[rgba(254,215,170,0.28)] blur-[110px] animate-pulseSlow style={{ animationDelay: '2s' }}" />

      {/* Lavender Orb */}
      <div className="absolute top-[60%] left-[12%] w-[480px] h-[480px] rounded-full bg-[rgba(221,214,254,0.25)] blur-[120px] animate-pulseSlow style={{ animationDelay: '4s' }}" />

      {/* Sky Orb */}
      <div className="absolute -bottom-[10%] right-[15%] w-[420px] h-[420px] rounded-full bg-[rgba(186,230,253,0.30)] blur-[100px] animate-pulseSlow style={{ animationDelay: '1s' }}" />

      {/* Rose Orb */}
      <div className="absolute top-[40%] right-[35%] w-[380px] h-[380px] rounded-full bg-[rgba(254,205,211,0.22)] blur-[100px] animate-pulseSlow style={{ animationDelay: '3s' }}" />
    </div>
  );
}
