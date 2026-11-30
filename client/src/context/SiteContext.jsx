import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const SiteContext = createContext(null);

const fallbackSettings = {
  agencyName: "Patel's Media",
  tagline: 'We Make Brands & Local Stores Go Viral',
  aboutStory:
    "Patel's Media is a creative promotional video and social media agency helping local shops, stores, and growing brands capture attention on Instagram and beyond.",
  email: 'patelsmediaho@gmail.com',
  phone: '+91 91581 41282',
  whatsapp: '+919158141282',
  address: 'Pune, Maharashtra, India',
  workingHours: 'Mon - Sat: 10:00 AM - 7:00 PM',
  gstNumber: '27INLPP4626M1Z5',
  socialLinks: {
    instagram: 'https://www.instagram.com/patels.media?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw==',
    youtube: 'https://www.youtube.com/@Techykatta',
    facebook: '',
    linkedin: '',
  },
  stats: {
    brandsPromoted: 150,
    videosCreated: 600,
    totalReach: '5M+',
    happyClients: 130,
  },
  bookingSlots: ['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'],
};

export const SiteProvider = ({ children }) => {
  const [settings, setSettings] = useState(fallbackSettings);

  const refreshSettings = async () => {
    try {
      const { data } = await api.get('/admin/settings');
      if (data.settings) setSettings({ ...fallbackSettings, ...data.settings });
    } catch {
      // Keep fallback settings if offline
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SiteContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => useContext(SiteContext);
