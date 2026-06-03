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

export const CastleListTableView: React.FC<CastleListProps> = ({ castles, onSelectCastle, onDeleteCastle }) => {
  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this item?')) {
      onDeleteCastle(id);
    }
  };

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {castles.filter(castle => castle.status !== CastleStatus.Unavailable).map((castle) => (
          <div key={castle.id} className="bg-white rounded-lg shadow-soft p-4">
            <div className="flex gap-4">
              <img className="h-20 w-20 rounded-md object-cover flex-shrink-0" src={castle.imageUrl} alt={castle.name} />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-brand-dark-blue truncate">{castle.name}</h3>
                <p className="text-sm text-slate-500">{castle.category}</p>
                {castle.status !== CastleStatus.Available && (
                  <span className={`mt-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[castle.status]}`}>
                    {castle.status}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium text-gray-500 mb-0.5">From</span>
                <p className="text-md font-semibold text-brand-purple">£{castle.pricePerHour}</p>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button 
                    onClick={() => onSelectCastle(castle)}
                    className="p-2 text-brand-blue hover:bg-brand-blue/10 rounded-md transition-colors"
                    aria-label={`Edit ${castle.name}`}
                >
                    <Icon path={ICONS.edit} className="w-5 h-5"/>
                </button>
                <button 
                    onClick={(e) => handleDelete(e, castle.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                    aria-label={`Delete ${castle.name}`}
                >
                    <Icon path={ICONS.delete} className="w-5 h-5"/>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Item Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Category
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Price
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {castles.filter(castle => castle.status !== CastleStatus.Unavailable).map((castle) => (
                <tr key={castle.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img className="h-10 w-10 rounded-md object-cover" src={castle.imageUrl} alt={castle.name} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-brand-dark-blue">{castle.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {castle.status !== CastleStatus.Available && (
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[castle.status]}`}>
                        {castle.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {castle.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-brand-purple">
                    From £{castle.pricePerHour}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                          onClick={() => onSelectCastle(castle)}
                          className="p-2 text-brand-blue hover:bg-brand-blue/10 rounded-md transition-colors"
                          aria-label={`Edit ${castle.name}`}
                      >
                          <Icon path={ICONS.edit} className="w-5 h-5"/>
                      </button>
                      <button 
                          onClick={(e) => handleDelete(e, castle.id)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                          aria-label={`Delete ${castle.name}`}
                      >
                          <Icon path={ICONS.delete} className="w-5 h-5"/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};