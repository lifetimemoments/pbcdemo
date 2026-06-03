import React from 'react';
import { BouncyCastle } from '../types';
import { Icon } from './Icon';

interface HireItemDetailProps {
  castle: BouncyCastle;
  onBack: () => void;
}

const suitabilityLabels: Record<string, string> = {
  indoorsOnHardSurface: 'Indoors on hard surface',
  outdoorsOnGrass: 'Outdoors on grass',
  outdoorsOnDirtPatch: 'Outdoors on dirt patch',
  outdoorsOnConcrete: 'Outdoors on concrete',
  outdoorsOnHardSurface: 'Outdoors on hard surface',
  outdoorsOnTarmac: 'Outdoors on tarmac',
  outdoorsUnderCover: 'Outdoors under cover',
};

const ICONS = {
    back: "M10.828 12l4.95 4.95-1.414 1.414L8 12l6.364-6.364 1.414 1.414L10.828 12z",
    size: "M3 3.75A.75.75 0 013.75 3h16.5a.75.75 0 01.75.75v16.5a.75.75 0 01-.75.75H3.75a.75.75 0 01-.75-.75V3.75zM5.25 5.25v13.5h13.5V5.25H5.25zM10.5 8.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3zM10.5 11.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3zM10.5 14.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3z",
    capacity: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
    check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z",
};

export const HireItemDetail: React.FC<HireItemDetailProps> = ({ castle, onBack }) => {

  const suitableSurfaces = Object.entries(castle.surfaceSuitability || {})
    .filter(([, isSuitable]) => isSuitable)
    .map(([key]) => suitabilityLabels[key]);

  return (
    <div className="bg-brand-background animate-bounceIn">
      <div className="container mx-auto px-4 py-12 sm:py-16">
        <div className="mb-8">
            <button onClick={onBack} className="flex items-center gap-2 font-semibold text-gray-600 hover:text-brand-pink transition-colors">
                <Icon path={ICONS.back} className="w-5 h-5"/>
                <span>Back to all hires</span>
            </button>
        </div>
        
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-medium">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
              <div>
                <img 
                  src={castle.imageUrl} 
                  alt={castle.name} 
                  className="w-full aspect-square object-cover rounded-2xl shadow-large" 
                />
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-titan font-extrabold text-brand-dark-blue mb-4">{castle.name}</h1>
                <div className="flex flex-col items-start mb-6">
                  <span className="text-lg font-medium text-gray-500 mb-0.5">From</span>
                  <p className="text-4xl font-display font-bold text-brand-purple">
                    £{castle.pricePerHour}
                  </p>
                </div>
                <p className="text-slate-600 leading-relaxed mb-8">{castle.description}</p>

                <div className="grid grid-cols-2 gap-4 text-center mb-8">
                    <div className="bg-brand-blue/10 p-4 rounded-xl">
                        <Icon path={ICONS.size} className="w-8 h-8 text-brand-blue mx-auto mb-2"/>
                        <p className="font-bold text-brand-dark-blue">Size</p>
                        <p className="text-sm text-slate-600">{castle.size}</p>
                    </div>
                     <div className="bg-brand-pink/10 p-4 rounded-xl">
                        <Icon path={ICONS.capacity} className="w-8 h-8 text-brand-pink mx-auto mb-2"/>
                        <p className="font-bold text-brand-dark-blue">Capacity</p>
                        <p className="text-sm text-slate-600">{castle.capacity} kids</p>
                    </div>
                </div>
                
                <button className="w-full px-8 py-4 font-bold text-lg sm:text-xl text-white bg-gradient-to-r from-brand-pink to-brand-yellow hover:from-brand-yellow hover:to-brand-pink rounded-full shadow-large transform hover:scale-105 transition-all duration-300 animate-glow">
                    Enquire or Book Now
                </button>
              </div>
            </div>
        </div>

        {suitableSurfaces.length > 0 && (
            <div className="mt-16 bg-white p-6 sm:p-8 rounded-2xl shadow-medium">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-medium mb-2 tracking-tight leading-tight">Suitability</h2>
                    <p className="text-gray-600 text-lg">This product is suitable for the following surfaces and locations:</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
                    {suitableSurfaces.map(surface => (
                        <div key={surface} className="flex items-center gap-3 bg-gradient-to-r from-brand-green/5 to-brand-blue/5 border-2 border-brand-green/30 text-brand-dark-blue font-semibold px-5 py-4 rounded-xl text-base shadow-sm hover:shadow-md transition-shadow">
                            <Icon path={ICONS.check} className="w-6 h-6 text-brand-green flex-shrink-0" />
                            <span className="text-base">{surface}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};