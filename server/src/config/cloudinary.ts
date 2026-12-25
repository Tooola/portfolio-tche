import { v2 as cloudinary } from 'cloudinary';
import { cloudinaryCredentials, isCloudinaryConfigured } from './env.js';

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudinaryCredentials.cloudName,
    api_key: cloudinaryCredentials.apiKey,
    api_secret: cloudinaryCredentials.apiSecret,
    secure: true,
  });
}

export { cloudinary };
