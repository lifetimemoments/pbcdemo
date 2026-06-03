import React from 'react';
import { BouncyCastle, CastleStatus } from '../types';
import { Icon } from './Icon';

interface CastleCardProps {
  castle: BouncyCastle;
  onSelectCastle: (castle: BouncyCastle) => void;
}

const statusStyles: Record<CastleStatus, string> = {
  [CastleStatus.Available]: 'bg-green-100 text-green-800',
  [CastleStatus.Unavailable]: 'bg-gray-100 text-gray-800',
  [CastleStatus.Maintenance]: 'bg-red-100 text-red-800',
};

const ICONS = {
    size: "M3 3.75A.75.75 0 013.75 3h16.5a.75.75 0 01.75.75v16.5a.75.75 0 01-.75.75H3.75a.75.75 0 01-.75-.75V3.75zM5.25 5.25v13.5h13.5V5.25H5.25zM10.5 8.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3zM10.5 11.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3zM10.5 14.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3z",
    capacity: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
}

export const CastleCard: React.FC<CastleCardProps> = ({ castle, onSelectCastle }) => {
  return (
    <div className="bg-brand-subtle rounded-2xl shadow-soft hover:shadow-medium overflow-hidden transform hover:-translate-y-1 transition-all duration-300 group relative flex flex-col">
       {castle.isPopular && (
        <div className="absolute top-3 -right-11 transform rotate-45 bg-brand-pink text-white text-xs font-bold px-10 py-1 z-20 shadow-md">
          Popular
        </div>
      )}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src={castle.imageUrl} alt={castle.name} />
        <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
            {castle.status !== CastleStatus.Available && (
              <div className={`px-3 py-1 text-sm font-bold rounded-full ${statusStyles[castle.status]}`}>
                {castle.status}
              </div>
            )}
        </div>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-2">
            <div className="px-3 py-1 text-xs font-bold text-brand-blue bg-brand-blue/10 rounded-full inline-block">
                {castle.category}
            </div>
        </div>
        <h3 className="text-2xl font-titan font-medium text-brand-dark-blue mb-2 tracking-tight leading-tight">{castle.name}</h3>
        <p className="text-gray-600 mb-4 h-12 overflow-hidden text-sm">{castle.description}</p>
        
        <div className="mt-auto pt-4 border-t border-slate-100">
            <div className="flex justify-between items-center text-gray-700 mb-4">
              <div className="flex items-center space-x-2">
                <Icon path={ICONS.size} className="w-5 h-5 text-brand-blue" />
                <span className="font-semibold text-sm">{castle.size}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Icon path={ICONS.capacity} className="w-5 h-5 text-brand-pink" />
                <span className="font-semibold text-sm">{castle.capacity} kids</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium text-gray-500 mb-0.5">From</span>
                <p className="text-3xl font-display font-bold text-brand-purple">
                  £{castle.pricePerHour}
                </p>
              </div>
              <button 
                onClick={() => onSelectCastle(castle)}
                className="px-5 py-2.5 font-semibold text-sm text-brand-dark-blue bg-slate-200/70 rounded-full hover:bg-brand-yellow transform group-hover:scale-105 transition-all duration-300"
              >
                View & Book
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};