import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    agencyName: {
      type: String,
      default: "Patel's Media",
    },
    tagline: {
      type: String,
      default: 'We Make Brands & Local Stores Go Viral',
    },
    logoUrl: {
      type: String,
      default: '',
    },
    heroVideoUrl: {
      type: String,
      default: '',
    },
    aboutStory: {
      type: String,
      default:
        "Patel's Media is a creative promotional video and social media agency helping local shops, stores, and growing brands capture attention on Instagram and beyond.",
    },
    email: {
      type: String,
      default: 'patelsmediaho@gmail.com',
    },
    phone: {
      type: String,
      default: '+91 91581 41282',
    },
    whatsapp: {
      type: String,
      default: '+919158141282',
    },
    address: {
      type: String,
      default: 'Pune, Maharashtra, India',
    },
    workingHours: {
      type: String,
      default: 'Mon - Sat: 10:00 AM - 7:00 PM',
    },
    gstNumber: {
      type: String,
      default: '27INLPP4626M1Z5',
    },
    socialLinks: {
      instagram: {
        type: String,
        default: 'https://www.instagram.com/patels.media?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw==',
      },
      youtube: { type: String, default: 'https://www.youtube.com/@Techykatta' },
      facebook: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    stats: {
      brandsPromoted: { type: Number, default: 150 },
      videosCreated: { type: Number, default: 600 },
      totalReach: { type: String, default: '5M+' },
      happyClients: { type: Number, default: 130 },
    },
    bookingSlots: {
      type: [String],
      default: ['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'],
    },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
