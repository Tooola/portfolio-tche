import path from 'node:path';
import fs from 'node:fs/promises';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { cloudinary } from '../config/cloudinary.js';
import { env, isCloudinaryConfigured } from '../config/env.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { HeroCampaign } from '../models/HeroCampaign.js';
import { MediaAsset } from '../models/MediaAsset.js';
import { INITIAL_EXPERIENCES, INITIAL_HERO_CAMPAIGNS } from '../services/seedService.js';

const ARTIFACT_DIR =
  'C:/Users/FAYOMI J. Ezéchias/.gemini/antigravity/brain/e6b83898-1c35-48d8-b811-adb47355bc84';

const PROJECT_IMAGES: Record<string, { file: string; alt: string }> = {
  'openai-analytics': {
    file: 'openai_analytics_showcase_v2_1798208273892.jpg',
    alt: 'Illustration de tableau de bord analytique IA OpenAI Analytics',
  },
  'codeb-energies': {
    file: 'codeb_energies_mockup_1798208209492.jpg',
    alt: 'Illustration plateforme web et reporting KPI CODEB Energies',
  },
  safcy: {
    file: 'civic_safety_platform_mockup_1798208212315.jpg',
    alt: 'Illustration prototype plateforme citoyenne SAFCY',
  },
  'cfp-savoir-faire-graduation-night': {
    file: 'graduation_event_tech_stage_1798208216545.jpg',
    alt: 'Illustration cérémonie interactive Graduation Night',
  },
  'phyto-care-ai': {
    file: 'agritech_ai_showcase_1798208204610.jpg',
    alt: 'Illustration conceptuelle AgriTech et IA Phyto-Care AI',
  },
  'eazy-m-eazy-menu': {
    file: 'restaurant_digitization_mockup_1798208235076.jpg',
    alt: 'Illustration solution Eazy-M avec menu QR Code intégré',
  },
  'mtn-momo-redesign': {
    file: 'fintech_mobile_redesign_mockup_1798208267588.jpg',
    alt: 'Illustration concept UI/UX application paiement mobile',
  },
  'crm-tinz': {
    file: 'crm_saas_showcase_mockup_1798208275300.jpg',
    alt: 'Illustration interface CRM et suivi commercial',
  },
  'mail-tinz': {
    file: 'webmail_saas_showcase_1798208261748.jpg',
    alt: 'Illustration plateforme de messagerie professionnelle Mail Tinz',
  },
};

const CAMPAIGN_IMAGES: Record<string, { file: string; alt: string }> = {
  'Pâques 2027': {
    file: 'easter_spring_hero_bg_1798208236760.jpg',
    alt: 'Bannière saisonnière Pâques',
  },
  'Fête Nationale du Bénin – 1er Août': {
    file: 'benin_independence_hero_bg_1798208241793.jpg',
    alt: 'Bannière Fête Nationale du Bénin',
  },
};

async function uploadToCloudinary(localFile: string, folder: string, slugName: string) {
  const fullPath = path.join(ARTIFACT_DIR, localFile);
  const stats = await fs.stat(fullPath);

  const res = await cloudinary.uploader.upload(fullPath, {
    folder: `${env.CLOUDINARY_FOLDER}/${folder}`,
    public_id: `${slugName}-cover`,
    overwrite: true,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto', width: 1600, crop: 'limit' }],
  });

  await MediaAsset.findOneAndUpdate(
    { publicId: res.public_id },
    {
      url: res.secure_url,
      publicId: res.public_id,
      provider: 'cloudinary',
      resourceType: 'image',
      mimeType: 'image/jpeg',
      bytes: res.bytes || stats.size,
      originalName: localFile,
      folder,
    },
    { upsert: true, new: true },
  );

  return {
    url: res.secure_url,
    publicId: res.public_id,
    provider: 'cloudinary' as const,
    filename: localFile,
  };
}

async function run() {
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary is not configured in server/.env');
  }

  await connectDatabase(env.MONGODB_URI);

  // 1. Upload & assign all 9 project covers
  for (const [slug, meta] of Object.entries(PROJECT_IMAGES)) {
    const uploaded = await uploadToCloudinary(meta.file, 'projects', slug);
    const updated = await Project.findOneAndUpdate(
      { slug },
      {
        coverImage: {
          ...uploaded,
          alt: meta.alt,
          caption: 'Visuel illustratif temporaire modifiable depuis le CMS.',
        },
      },
      { new: true },
    );
    console.log(`✅ Project cover synced: ${slug} -> ${updated ? 'OK' : 'NOT_FOUND'}`);
  }

  // 2. Sync Experiences (add ITTIQ #1 and preserve ordering without duplicating)
  for (const exp of INITIAL_EXPERIENCES) {
    await Experience.findOneAndUpdate(
      { organization: exp.organization },
      exp,
      { upsert: true, new: true },
    );
  }
  console.log(`✅ Experiences synced (including ITTIQ #1): ${INITIAL_EXPERIENCES.length}`);

  // 3. Upload campaign backgrounds & sync 4 seasonal campaigns
  for (const camp of INITIAL_HERO_CAMPAIGNS) {
    let backgroundImage = null;
    const imgMeta = CAMPAIGN_IMAGES[camp.title];
    if (imgMeta) {
      const slugKey = camp.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-');
      const uploaded = await uploadToCloudinary(imgMeta.file, 'campaigns', slugKey);
      backgroundImage = {
        ...uploaded,
        alt: imgMeta.alt,
        caption: '',
      };
    }

    await HeroCampaign.findOneAndUpdate(
      { title: camp.title },
      {
        ...camp,
        backgroundImage,
      },
      { upsert: true, new: true },
    );
    console.log(`✅ Campaign synced: ${camp.title}${backgroundImage ? ' (with image)' : ' (gradient theme)'}`);
  }

  await disconnectDatabase();
  console.log('🎉 ALL ASSETS, ITTIQ EXPERIENCE, AND CAMPAIGNS SYNCED TO ATLAS + CLOUDINARY!');
}

run().catch((err) => {
  console.error('❌ Sync failed:', err);
  process.exit(1);
});
