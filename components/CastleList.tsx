import React from 'react';
import { BouncyCastle, CastleStatus } from '../types';
import { Icon } from './Icon';

interface CastleListProps {
  castles: BouncyCastle[];
  onSelectCastle: (castle: BouncyCastle) => void;
  onDeleteCastle: (id: number) => void;
}

const statusStyles: Record<CastleStatus, string> = {
  [CastleStatus.Available]: 'bg-green-100 text-green-800',
  [CastleStatus.Unavailable]: 'bg-gray-100 text-gray-800',
  [CastleStatus.Maintenance]: 'bg-red-100 text-red-800',
};

const ICONS = {
    edit: "M17.7,4.3c-0.4-0.4-1-0.4-1.4,0l-1.8,1.8l2.8,2.8l1.8-1.8c0.4-0.4,0.4-1,0-1.4L17.7,4.3z M13.1,7.5L5,15.6V19h3.4l8.1-8.1 L13.1,7.5z",
    delete: "M19,4h-3.5l-1-1h-5l-1,1H5v2h14V4z M6,19c0,1.1,0.9,2,2,2h8c1.1,0,2-0.9,2-2V7H6V19z",
};


export const CastleList: React.FC<CastleListProps> = ({ castles, onSelectCastle, onDeleteCastle }) => {
  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Prevent card click event from firing
    if (window.confirm('Are you sure you want to delete this item?')) {
      onDeleteCastle(id);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {castles.filter(castle => castle.status !== CastleStatus.Unavailable).map((castle) => (
        <div 
          key={castle.id} 
          className="bg-white rounded-xl shadow-soft overflow-hidden flex flex-col group transform hover:-translate-y-1 transition-transform duration-300"
        >
          <div className="relative">
            <img className="h-48 w-full object-cover" src={castle.imageUrl} alt={castle.name} />
            <div 
              onClick={() => onSelectCastle(castle)}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer"
            >
              <div className="flex items-center gap-2 text-white font-bold">
                <Icon path={ICONS.edit} className="w-5 h-5" />
                <span>Edit Item</span>
              </div>
            </div>
          </div>
          <div className="p-4 flex flex-col flex-grow">
            <h3 className="font-bold text-lg text-brand-dark-blue mb-1 truncate">{castle.name}</h3>
            {castle.status !== CastleStatus.Available && (
              <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[castle.status]} self-start mb-2`}>
                {castle.status}
              </span>
            )}
            <div className="flex flex-col items-start">
                <span className="text-sm font-medium text-gray-500 mb-0.5">From</span>
                <p className="text-brand-purple font-bold text-xl">£{castle.pricePerHour}</p>
              </div>
            <div className="mt-auto pt-4 flex gap-2">
              <button 
                onClick={() => onSelectCastle(castle)} 
                className="w-full flex justify-center items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-brand-blue rounded-lg shadow-sm hover:bg-opacity-90 transition-colors"
              >
                <Icon path={ICONS.edit} className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button 
                onClick={(e) => handleDelete(e, castle.id)}
                className="w-full flex justify-center items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-lg shadow-sm hover:bg-red-600 transition-colors"
              >
                <Icon path={ICONS.delete} className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};