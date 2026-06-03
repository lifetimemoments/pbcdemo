import React, { useState, useEffect } from 'react';
import { BouncyCastle, CastleStatus, SurfaceSuitability } from '../types';
import { Icon } from './Icon';

interface CastleDetailProps {
  castle: BouncyCastle;
  onUpdate: (castle: BouncyCastle) => void;
  onDelete: (id: number) => void;
  availableThemes: string[];
  onAddNewTheme: (theme: string) => void;
}

const suitabilityOptions: { key: keyof SurfaceSuitability; label: string }[] = [
  { key: 'indoorsOnHardSurface', label: 'Indoors on hard surface' },
  { key: 'outdoorsOnGrass', label: 'Outdoors on grass' },
  { key: 'outdoorsUnderCover', label: 'Outdoors under cover' },
  { key: 'outdoorsOnHardSurface', label: 'Outdoors on hard surface' },
  { key: 'outdoorsOnConcrete', label: 'Outdoors on concrete' },
  { key: 'outdoorsOnTarmac', label: 'Outdoors on tarmac' },
  { key: 'outdoorsOnDirtPatch', label: 'Outdoors on dirt patch' },
];

const ICONS = {
  upload: "M9.9,8.9l-2.2,2.2c-0.4,0.4-1,0.4-1.4,0L4.1,8.9C3.7,8.5,3.7,7.9,4.1,7.5s1-0.4,1.4,0l1.1,1.1V4c0-0.6,0.4-1,1-1s1,0.4,1,1v4.6 l1.1-1.1c0.4-0.4,1-0.4,1.4,0S10.3,8.5,9.9,8.9z M18,9c-0.6,0-1,0.4-1,1v5H7v-5c0-0.6-0.4-1-1-1s-1,0.4-1,1v6c0,0.6,0.4,1,1,1h12 c0.6,0,1-0.4,1-1v-6C19,9.4,18.6,9,18,9z",
  delete: "M19,4h-3.5l-1-1h-5l-1,1H5v2h14V4z M6,19c0,1.1,0.9,2,2,2h8c1.1,0,2-0.9,2-2V7H6V19z",
};


export const CastleDetail: React.FC<CastleDetailProps> = ({ castle, onUpdate, onDelete, availableThemes, onAddNewTheme }) => {
  const [formData, setFormData] = useState<BouncyCastle>(castle);
  const [imagePreview, setImagePreview] = useState<string>(castle.imageUrl);
  const [newTheme, setNewTheme] = useState('');
  
  const inputClasses = "block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue";

  useEffect(() => {
    setFormData(castle);
    setImagePreview(castle.imageUrl);
  }, [castle]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        if (name === 'isPopular' || name === 'isUpsell') {
          setFormData(prev => ({ ...prev, [name]: checked }));
        }
    } else {
        setFormData(prev => ({ ...prev, [name]: name === 'pricePerHour' || name === 'capacity' ? Number(value) : value }));
    }
  };
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setFormData(prev => ({ ...prev, imageUrl: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleThemeChange = (theme: string) => {
    setFormData(prev => {
        const newThemes = prev.theme.includes(theme)
            ? prev.theme.filter(t => t !== theme)
            : [...prev.theme, theme];
        return { ...prev, theme: newThemes };
    });
  };

  const handleAddNewThemeClick = () => {
    const themeToAdd = newTheme.trim();
    if (themeToAdd && !availableThemes.includes(themeToAdd)) {
        onAddNewTheme(themeToAdd);
        setNewTheme('');
    }
  };

  const handleSuitabilityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
        ...prev,
        surfaceSuitability: { ...prev.surfaceSuitability, [name]: checked }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
    alert('Changes saved successfully!');
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${castle.name}"? This action cannot be undone.`)) {
        onDelete(castle.id);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-medium">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Image & Core Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="p-4 border rounded-xl bg-slate-50/50">
                <h3 className="font-bold text-slate-700 mb-2">Item Image</h3>
                <div className="aspect-square bg-slate-200 rounded-lg overflow-hidden relative group">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <label htmlFor="imageUpload" className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Icon path={ICONS.upload} className="w-8 h-8 mb-2" />
                        <span className="font-semibold">Change Image</span>
                    </label>
                    <input id="imageUpload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                </div>
                <p className="text-xs text-slate-500 mt-2">For best results, upload a square image.</p>
            </div>
            <div className="p-4 border rounded-xl bg-slate-50/50">
                <h3 className="font-bold text-slate-700 mb-4">Settings</h3>
                <div>
                  <label htmlFor="status" className="block text-sm font-bold text-slate-700 mb-1">Status</label>
                  <select id="status" name="status" value={formData.status} onChange={handleChange} className={inputClasses}>
                    {Object.values(CastleStatus).map(status => ( <option key={status} value={status}>{status}</option> ))}
                  </select>
                </div>
                <div className="flex items-center pt-4 mt-4 border-t">
                  <input id="isPopular" name="isPopular" type="checkbox" checked={!!formData.isPopular} onChange={handleChange} className="h-5 w-5 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"/>
                  <label htmlFor="isPopular" className="ml-3 block text-sm font-bold text-slate-700">Mark as Popular</label>
                </div>
                <div className="flex items-center pt-4 mt-4 border-t">
                  <input id="isUpsell" name="isUpsell" type="checkbox" checked={!!formData.isUpsell} onChange={handleChange} className="h-5 w-5 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"/>
                  <label htmlFor="isUpsell" className="ml-3 block text-sm font-bold text-slate-700">Mark as Add-on/Upsell Item</label>
                </div>
            </div>
          </div>

          {/* Right Column: Main Form Data */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-1">Castle Name</label>
                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className={inputClasses} required/>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="description" className="block text-sm font-bold text-slate-700 mb-1">Description</label>
                <textarea id="description" name="description" rows={4} value={formData.description} onChange={handleChange} className={inputClasses}/>
              </div>
              <div>
                <label htmlFor="pricePerHour" className="block text-sm font-bold text-slate-700 mb-1">Price per Day (£)</label>
                <input type="number" id="pricePerHour" name="pricePerHour" value={formData.pricePerHour} onChange={handleChange} className={inputClasses}/>
              </div>
               <div>
                <label htmlFor="category" className="block text-sm font-bold text-slate-700 mb-1">Category</label>
                <input type="text" id="category" name="category" value={formData.category} onChange={handleChange} className={inputClasses} />
              </div>
              <div>
                <label htmlFor="size" className="block text-sm font-bold text-slate-700 mb-1">Size</label>
                <input type="text" id="size" name="size" value={formData.size} onChange={handleChange} className={inputClasses}/>
              </div>
              <div>
                <label htmlFor="capacity" className="block text-sm font-bold text-slate-700 mb-1">Capacity (kids)</label>
                <input type="number" id="capacity" name="capacity" value={formData.capacity} onChange={handleChange} className={inputClasses}/>
              </div>
            </div>

            {/* Themes Section */}
            <div className="mt-6 border-t pt-6">
              <h4 className="text-md font-bold text-slate-700 mb-1">Themes</h4>
              <p className="text-sm text-slate-500 mb-4">Select all themes that apply to this item.</p>
              <div className="max-h-32 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 p-3 bg-slate-50/50 rounded-lg border">
                {availableThemes.map(theme => (
                    <div key={theme} className="flex items-center">
                        <input id={`theme-${theme}`} type="checkbox" checked={formData.theme.includes(theme)} onChange={() => handleThemeChange(theme)} className="h-4 w-4 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"/>
                        <label htmlFor={`theme-${theme}`} className="ml-2 block text-sm text-slate-900">{theme}</label>
                    </div>
                ))}
              </div>
              <div className="flex gap-2 mt-3">
                <input type="text" value={newTheme} onChange={(e) => setNewTheme(e.target.value)} placeholder="Add new theme..." className={`${inputClasses} text-sm flex-grow`}/>
                <button type="button" onClick={handleAddNewThemeClick} className="px-4 py-2 text-sm font-semibold text-white bg-brand-dark-blue rounded-md hover:bg-opacity-80">Add</button>
              </div>
            </div>
            
            {/* Suitability Section */}
            <div className="mt-6 border-t pt-6">
              <h4 className="text-md font-bold text-slate-700 mb-2">Surface Suitability</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                {suitabilityOptions.map(option => (
                    <div key={option.key} className="flex items-center">
                        <input id={option.key} name={option.key} type="checkbox" checked={!!(formData.surfaceSuitability && formData.surfaceSuitability[option.key])} onChange={handleSuitabilityChange} className="h-4 w-4 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"/>
                        <label htmlFor={option.key} className="ml-2 block text-sm text-slate-900">{option.label}</label>
                    </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
        <button type="button" onClick={handleDelete} className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 font-semibold text-red-600 bg-red-100 rounded-full hover:bg-red-200 transition-colors">
          <Icon path={ICONS.delete} className="w-5 h-5"/>
          <span>Delete Item</span>
        </button>
        <button type="submit" className="w-full sm:w-auto px-8 py-3 font-semibold text-white bg-brand-pink rounded-full shadow-lg hover:bg-opacity-90 transform hover:-translate-y-0.5 transition duration-300">
          Save Changes
        </button>
      </div>
    </form>
  );
};