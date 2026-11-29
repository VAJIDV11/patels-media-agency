import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Service from '../models/Service.js';
import SiteSettings from '../models/SiteSettings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const defaultServices = [
  {
    title: 'Store Promotion Reel',
    description: 'On-location high-energy Instagram Reel showcasing your shop, products, and offers to drive local footfall.',
    icon: 'Store',
    price: 4999,
    duration: '2-3 Days',
    tier: 'Basic',
    order: 1,
    features: ['On-site shoot (2 hours)', '1 Edited Instagram Reel', 'Trending audio & color grading', 'Story mention'],
  },
  {
    title: 'Brand Sponsorship Package',
    description: 'Complete sponsored campaign including Reel, Story sequence, and pinned highlight for maximum brand awareness.',
    icon: 'Megaphone',
    price: 11999,
    duration: '4-5 Days',
    tier: 'Standard',
    order: 2,
    features: ['Script & concept planning', '2 High-retention Reels', '3 Instagram Stories with link', 'Performance report'],
  },
  {
    title: 'Full Social Media Production',
    description: 'Monthly content creation, professional editing, and growth strategy tailored for growing retail brands.',
    icon: 'Film',
    price: 24999,
    duration: 'Monthly',
    tier: 'Premium',
    order: 3,
    features: ['8 Reels per month', 'Product & store photography', 'Dedicated editor & strategist', 'Priority shoot scheduling'],
  },
];

/**
 * Seed admin account, default services, and site settings.
 */
const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    }

    let admin = await User.findOne({ email: adminEmail });
    if (admin) {
      admin.role = 'admin';
      admin.isEmailVerified = true;
      admin.isActive = true;
      await admin.save({ validateBeforeSave: false });
      console.log(`Admin ready: ${adminEmail}`);
    } else {
      await User.create({
        name: `${process.env.AGENCY_NAME || "Patel's Media"} Admin`,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
        teamTitle: 'Founder & Creator',
      });
      console.log(`Admin created: ${adminEmail}`);
    }

    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      await Service.insertMany(defaultServices);
      console.log('Default services seeded (3 packages)');
    }

    const settingsCount = await SiteSettings.countDocuments();
    if (settingsCount === 0) {
      await SiteSettings.create({
        agencyName: process.env.AGENCY_NAME || "Patel's Media",
        email: adminEmail,
      });
      console.log('Default site settings seeded');
    }

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
