
import React from 'react';
import { BouncyCastle } from '../types';
import { CastleCard } from './CastleCard';

interface CastleGridProps {
  castles: BouncyCastle[];
  onSelectCastle: (castle: BouncyCastle) => void;
}

export const CastleGrid: React.FC<CastleGridProps> = ({ castles, onSelectCastle }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
      {castles.map((castle, index) => (
        <div key={castle.id} style={{ animationDelay: `${index * 100}ms` }} className="animate-bounceIn">
          <CastleCard castle={castle} onSelectCastle={onSelectCastle} />
        </div>
      ))}
    </div>
  );
};
