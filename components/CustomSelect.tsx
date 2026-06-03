
import React, { useState, useRef, useEffect } from 'react';
import { BouncyCastle, CastleStatus } from '../types';
import { Icon } from './Icon';

interface CustomSelectProps {
  options: BouncyCastle[];
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  disabled?: boolean;
}

const ICONS = {
    chevronDown: "M19.5 8.25l-7.5 7.5-7.5-7.5",
    check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z",
};

export const CustomSelect: React.FC<CustomSelectProps> = ({ options, value, onChange, placeholder = 'Select an option', disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find(option => option.id === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionId: number) => {
    onChange(optionId);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={selectRef}>
      <button
        type="button"
        className={`w-full flex items-center justify-between p-3 bg-white border border-slate-300 rounded-lg shadow-sm text-left focus:outline-none focus:ring-2 focus:ring-brand-blue ${disabled ? 'bg-slate-100 cursor-not-allowed' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        disabled={disabled}
      >
        {selectedOption ? (
          <div className="flex items-center gap-3">
            <img src={selectedOption.imageUrl} alt={selectedOption.name} className="w-12 h-12 object-cover rounded-md" />
            <div className="flex-grow">
              <span className="font-semibold text-brand-dark block">{selectedOption.name}</span>
              <div className="flex flex-col items-start">
                  <span className="text-sm font-medium text-gray-500 mb-0.5">From</span>
                  <span className="text-brand-purple font-bold">£{selectedOption.pricePerHour}</span>
                </div>
            </div>
          </div>
        ) : (
          <span className="text-slate-500">{placeholder}</span>
        )}
        <Icon path={ICONS.chevronDown} className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <ul
          className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto animate-bounceIn"
          style={{animationDuration: '0.3s'}}
          role="listbox"
        >
          {options.filter(option => option.status !== CastleStatus.Unavailable).map(option => (
            <li
              key={option.id}
              className="flex items-center gap-3 p-3 hover:bg-slate-100 cursor-pointer"
              onClick={() => handleSelect(option.id)}
              role="option"
              aria-selected={value === option.id}
            >
              <img src={option.imageUrl} alt={option.name} className="w-12 h-12 object-cover rounded-md" />
              <div className="flex-grow min-w-0">
                <span className="font-semibold text-brand-dark block truncate">{option.name}</span>
                <div className="flex flex-col items-start">
                  <span className="text-sm font-medium text-gray-500 mb-0.5">From</span>
                  <span className="text-slate-500">£{option.pricePerHour}</span>
                </div>
              </div>
              {value === option.id && <Icon path={ICONS.check} className="w-5 h-5 text-brand-pink flex-shrink-0" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
