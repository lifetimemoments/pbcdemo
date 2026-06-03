import React, { useState, useMemo } from 'react';
import { BouncyCastle } from '../types';
import { CastleGrid } from './CastleGrid';

interface AllProductsSectionProps {
  castles: BouncyCastle[];
  onSelectCastle: (castle: BouncyCastle) => void;
}

export const AllProductsSection: React.FC<AllProductsSectionProps> = ({ castles, onSelectCastle }) => {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(castles.map(c => c.category)))];
  }, [castles]);
  
  const filteredCastles = useMemo(() => {
      if (activeCategory === 'All') {
        return castles;
      }
      return castles.filter(c => c.category === activeCategory);
  }, [castles, activeCategory]);

  return (
    <div className="bg-brand-background py-16 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl sm:text-5xl font-extrabold">
            Our Hires
          </h2>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            From classic bouncers to giant slides and soft play, we've got the fun covered.
          </p>
        </div>

        <div className="flex justify-center flex-wrap gap-3 sm:gap-4 mb-12">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2.5 font-semibold rounded-full text-sm sm:text-base transition-all duration-300 transform hover:-translate-y-0.5 ${
                activeCategory === category
                  ? 'bg-brand-yellow text-brand-dark-blue shadow-medium'
                  : 'bg-white text-slate-700 hover:bg-slate-100 shadow-soft hover:shadow-medium'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        
        <CastleGrid castles={filteredCastles} onSelectCastle={onSelectCastle} />
      </div>
    </div>
  );
};