// ImageKit.io Service for Bouncy Castles CMS
// Uploads are routed through a Netlify function so the private key stays server-side.

interface ImageKitUploadResponse {
  url: string;
  fileId: string;
  name: string;
}

export class ImageKitService {
  private static readonly config = {
    publicKey: import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY || '',
    urlEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || ''
  };

  // Upload image using client-side auth (private key stays server-side)
  static async uploadImage(file: File, fileName?: string): Promise<ImageKitUploadResponse> {
    try {
      const uniqueFileName = fileName || `${Date.now()}-${file.name}`;

      // 1. Get auth params from server
      const authRes = await fetch('/.netlify/functions/get-imagekit-auth');
      if (!authRes.ok) {
        throw new Error('Failed to get upload authentication');
      }
      const { token, expire, signature } = await authRes.json();

      // 2. Upload as multipart directly to ImageKit
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', uniqueFileName);
      formData.append('folder', 'bouncy-castles');
      formData.append('useUniqueFileName', 'true');
      formData.append('tags', 'bouncy-castle,cms');
      formData.append('publicKey', this.config.publicKey);
      formData.append('token', token);
      formData.append('expire', String(expire));
      formData.append('signature', signature);

      const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('ImageKit upload failed:', response.status, errorBody);
        throw new Error(`Upload failed (${response.status}): ${errorBody || response.statusText}`);
      }

      const result = await response.json();
      return { url: result.url, fileId: result.fileId, name: result.name };
    } catch (error) {
      console.error('ImageKit upload error:', error);
      throw new Error('Failed to upload image to ImageKit');
    }
  }

  // Upload image from URL via Netlify function
  static async uploadFromUrl(imageUrl: string, fileName?: string): Promise<ImageKitUploadResponse> {
    try {
      const uniqueFileName = fileName || `${Date.now()}-${imageUrl.split('/').pop() || 'image'}`;

      const response = await fetch('/.netlify/functions/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: uniqueFileName,
          imageUrl,
          folder: 'bouncy-castles',
        })
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        console.error('ImageKit URL upload failed:', response.status, errorBody);
        throw new Error(errorBody.error || `Upload failed (${response.status})`);
      }

      return await response.json();
    } catch (error) {
      console.error('ImageKit URL upload error:', error);
      throw new Error('Failed to upload image from URL to ImageKit');
    }
  }

  // Delete image — NOTE: should be moved to a Netlify function for full security
  static async deleteImage(fileId: string): Promise<void> {
    try {
      const response = await fetch(`/.netlify/functions/delete-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileId })
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `Delete failed: ${response.statusText}`);
      }
    } catch (error) {
      console.error('ImageKit delete error:', error);
      throw new Error('Failed to delete image from ImageKit');
    }
  }

  // List files in folder — NOTE: should be moved to a Netlify function for full security
  static async listFiles(folder: string = 'bouncy-castles'): Promise<any[]> {
    try {
      const response = await fetch(`/.netlify/functions/list-files?folder=${encodeURIComponent(folder)}`);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `List failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('ImageKit list files error:', error);
      throw new Error('Failed to list files from ImageKit');
    }
  }

  // Generate transformed URL
  static getImageUrl(path: string, transformationOptions?: any): string {
    const transformations = transformationOptions || [
      {
        height: 300,
        width: 400,
        crop: 'at_max'
      }
    ];

    const transformationString = transformations
      .map(t => `${t.height || ''}x${t.width || ''}${t.crop ? '-' + t.crop : ''}`)
      .join(',');

    return `${this.config.urlEndpoint}/tr:${transformationString}/${path}`;
  }

  // Bulk upload helper
  static async uploadMultipleImages(files: File[]): Promise<ImageKitUploadResponse[]> {
    try {
      const uploadPromises = files.map(file => this.uploadImage(file));
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('Bulk upload error:', error);
      throw new Error('Failed to upload multiple images to ImageKit');
    }
  }

  // Update image (delete old and upload new)
  static async updateImage(oldFileId: string, newFile: File): Promise<ImageKitUploadResponse> {
    try {
      await this.deleteImage(oldFileId);
      return await this.uploadImage(newFile);
    } catch (error) {
      console.error('ImageKit update error:', error);
      throw new Error('Failed to update image in ImageKit');
    }
  }

  // Get URL endpoint
  static getUrlEndpoint(): string {
    return this.config.urlEndpoint;
  }

  // Get public key
  static getPublicKey(): string {
    return this.config.publicKey;
  }
}
