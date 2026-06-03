import React, { useState, useEffect } from 'react';
import { ImageUpload } from './ImageUpload';
import { SettingsService } from '../services/settingsService';

interface AdminSettingsProps {
  logoUrl?: string;
  onLogoChange: (url: string) => void;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ logoUrl, onLogoChange }) => {
  const [photoboothLogoUrl, setPhotoboothLogoUrl] = useState('');
  const [photoboothPartnerName, setPhotoboothPartnerName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const [logoUrl, partnerName] = await Promise.all([
          SettingsService.getPhotoboothLogoUrl(),
          SettingsService.getPhotoboothPartnerName()
        ]);
        setPhotoboothLogoUrl(logoUrl);
        setPhotoboothPartnerName(partnerName);
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handlePhotoboothLogoUpload = async (url: string, fileId: string) => {
    setPhotoboothLogoUrl(url);
    await SettingsService.setPhotoboothLogoUrl(url);
  };

  const handlePartnerNameChange = async (name: string) => {
    setPhotoboothPartnerName(name);
    await SettingsService.setPhotoboothPartnerName(name);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Site Logo Settings */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Brand Settings</h2>
        <p className="text-sm text-gray-600">Upload a new logo for the homepage hero. PNG with transparent background works best.</p>
      </div>

      <div className="bg-white border rounded-xl shadow-sm p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Site Logo</h3>
        <ImageUpload
          currentImageUrl={logoUrl}
          onImageUploaded={(url) => onLogoChange(url)}
          placeholder="Click to upload your logo"
          className="max-w-md"
        />
        {logoUrl && (
          <p className="text-xs text-gray-500 mt-3">Current logo is in use on the homepage.</p>
        )}
      </div>

      {/* Photo Booth Settings */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Photo Booth Settings</h2>
        <p className="text-sm text-gray-600">Manage the photo booth partner information displayed on your website.</p>
      </div>

      <div className="bg-white border rounded-xl shadow-sm p-4 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Partner Logo</h3>
          <ImageUpload
            currentImageUrl={photoboothLogoUrl}
            onImageUploaded={handlePhotoboothLogoUpload}
            placeholder="Click to upload photobooth partner logo"
            className="max-w-md"
          />
          {photoboothLogoUrl && (
            <p className="text-xs text-gray-500 mt-3">
              This logo appears in the "In partnership with" section of the photo booth page.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="partner-name" className="block text-sm font-medium text-gray-700 mb-2">
            Partner Name
          </label>
          <input
            id="partner-name"
            type="text"
            value={photoboothPartnerName}
            onChange={(e) => handlePartnerNameChange(e.target.value)}
            className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter partner company name"
          />
          <p className="text-xs text-gray-500 mt-1">
            This name appears in the photo booth description and logo alt text.
          </p>
        </div>
      </div>

      {/* Preview Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Preview</h2>
        <p className="text-sm text-gray-600">See how your photo booth settings will appear on the website.</p>
      </div>

      <div className="bg-gradient-to-br from-[#0d1b52] to-[#1f3c88] border rounded-xl shadow-sm p-6 text-white">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs uppercase tracking-[0.35em]">In partnership with</span>
          {photoboothLogoUrl ? (
            <img
              src={photoboothLogoUrl}
              alt={`${photoboothPartnerName} logo`}
              className="h-9 w-auto"
            />
          ) : (
            <div className="h-9 w-32 bg-white/20 rounded flex items-center justify-center text-xs">
              No logo uploaded
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-white/80">
          Partnering with <span className="font-semibold">{photoboothPartnerName || 'Partner Name'}</span>, 
          our booth arrives with unlimited prints, fun props, and a friendly attendant.
        </p>
      </div>
    </div>
  );
};

export default AdminSettings;
