import React, { useMemo } from 'react';
import { BouncyCastle } from '../types';
import { CastleGrid } from './CastleGrid';

interface GardenGamesSectionProps {
  castles: BouncyCastle[];
  onSelectCastle: (castle: BouncyCastle) => void;
}

export const GardenGamesSection: React.FC<GardenGamesSectionProps> = ({ castles, onSelectCastle }) => {
  const gardenGames = useMemo(() => {
    return castles.filter(c => c.category === 'Garden Games');
  }, [castles]);

  if (gardenGames.length === 0) {
    return null;
  }

  return (
    <div className="relative overflow-hidden py-16 sm:py-24">
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#f0f9ff] via-[#ecfeff] to-[#fefce8]"
        aria-hidden="true"
      />
      <div className="confetti-overlay" aria-hidden="true" style={{ opacity: 0.12 }} />
      <span
        className="pointer-events-none absolute -top-14 right-[14%] h-32 w-32 rounded-[2.25rem] bg-brand-green/50 ring-4 ring-white/80 blur-2xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-16 left-[10%] h-36 w-36 rounded-full bg-brand-yellow/45 ring-4 ring-white/80 blur-3xl"
        aria-hidden="true"
      />
      <div className="container relative z-10 mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-extrabold">
            Fun Party Add-Ons
          </h2>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Double the fun with our awesome garden games and party extras! Perfect for keeping everyone entertained.
          </p>
        </div>
        <CastleGrid castles={gardenGames} onSelectCastle={onSelectCastle} />
      </div>
    </div>
  );
};