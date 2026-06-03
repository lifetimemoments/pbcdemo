import React, { useMemo } from 'react';
import { BouncyCastle } from '../types';
import { CastleGrid } from './CastleGrid';
import { SideConfetti } from './SideConfetti';

interface PopularHiresSectionProps {
  castles: BouncyCastle[];
  onSelectCastle: (castle: BouncyCastle) => void;
}

export const PopularHiresSection: React.FC<PopularHiresSectionProps> = ({ castles, onSelectCastle }) => {
  const popularCastles = useMemo(() => {
    return castles.filter(c => c.isPopular);
  }, [castles]);

  if (popularCastles.length === 0) {
    return null;
  }

  return (
    <div className="relative overflow-hidden py-16 sm:py-24">
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#e6f2ff] via-[#fef6ff] to-[#fff7ed]"
        aria-hidden="true"
      />
      <SideConfetti />
      <div className="confetti-overlay" aria-hidden="true" style={{ opacity: 0.14 }} />
      <span
        className="pointer-events-none absolute -top-16 left-[10%] h-32 w-32 rounded-[2rem] bg-brand-yellow/40 ring-4 ring-white/80 blur-2xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-20 right-[8%] h-40 w-40 rounded-full bg-brand-pink/40 ring-4 ring-white/80 blur-3xl"
        aria-hidden="true"
      />
      <div className="container relative z-10 mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-extrabold">
            Our Most Popular Hires
          </h2>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Check out the crowd favourites! These are our most booked and loved items.
          </p>
        </div>
        <CastleGrid castles={popularCastles} onSelectCastle={onSelectCastle} />
      </div>
    </div>
  );
};