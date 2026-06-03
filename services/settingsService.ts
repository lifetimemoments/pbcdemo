export interface Setting {
  id?: number;
  key: string;
  value: string;
  description?: string;
  updated_at?: string;
}

export class SettingsService {
  // Get all settings (cached)
  private static settingsCache: Record<string, string> | null = null;

  // Get a setting by key
  static async getSetting(key: string): Promise<string | null> {
    try {
      if (!this.settingsCache) {
        await this.loadSettings();
      }
      return this.settingsCache?.[key] || null;
    } catch (error) {
      console.error('Error getting setting:', error);
      return null;
    }
  }

  // Load all settings from Netlify function
  private static async loadSettings(): Promise<void> {
    try {
      const response = await fetch('/.netlify/functions/settings');
      if (response.ok) {
        const data = await response.json();
        this.settingsCache = {};
        Object.keys(data).forEach(key => {
          if (key !== 'id' && key !== 'updated_at') {
            this.settingsCache![key] = data[key];
          }
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      this.settingsCache = {};
    }
  }

  // Get all settings
  static async getAllSettings(): Promise<Setting[]> {
    try {
      const response = await fetch('/.netlify/functions/settings');
      if (response.ok) {
        const data = await response.json();
        return [data].map(row => ({
          id: row.id as number,
          key: row.key as string,
          value: row.value as string,
          description: row.description as string,
          updated_at: row.updated_at as string
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting all settings:', error);
      return [];
    }
  }

  // Update or create a setting (not implemented for read-only)
  static async setSetting(key: string, value: string, description?: string): Promise<boolean> {
    console.warn('setSetting not implemented - database is read-only via Netlify Functions');
    return false;
  }

  // Delete a setting (not implemented for read-only)
  static async deleteSetting(key: string): Promise<boolean> {
    console.warn('deleteSetting not implemented - database is read-only via Netlify Functions');
    return false;
  }

  // Get photobooth logo URL
  static async getPhotoboothLogoUrl(): Promise<string> {
    const url = await this.getSetting('photobooth_logo_url');
    return url || '/lifetime-moments-photography-logo.png';
  }

  // Set photobooth logo URL
  static async setPhotoboothLogoUrl(url: string): Promise<boolean> {
    return await this.setSetting('photobooth_logo_url', url, 'Photo booth partner logo URL');
  }

  // Get photobooth partner name
  static async getPhotoboothPartnerName(): Promise<string> {
    const name = await this.getSetting('photobooth_partner_name');
    return name || 'Lifetime Moments Photography';
  }

  // Set photobooth partner name
  static async setPhotoboothPartnerName(name: string): Promise<boolean> {
    return await this.setSetting('photobooth_partner_name', name, 'Photo booth partner name');
  }

  // Get site logo URL
  static async getSiteLogoUrl(): Promise<string> {
    const url = await this.getSetting('site_logo_url');
    return url || '';
  }

  // Set site logo URL
  static async setSiteLogoUrl(url: string): Promise<boolean> {
    return await this.setSetting('site_logo_url', url, 'Main site logo URL');
  }
}
