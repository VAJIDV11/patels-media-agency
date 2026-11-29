import { Link } from 'react-router-dom';
import { ArrowUp, Instagram, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Youtube } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function Footer() {
  const { settings } = useSite();
  const whatsappClean = (settings.whatsapp || '').replace(/\D/g, '');

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <>
      <footer className="bg-brand-card border-t border-brand-border mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 font-heading font-bold text-xl text-white mb-3">
              <img
                src={settings.logoUrl || '/assets/gst-badge.png'}
                alt={settings.agencyName}
                className="w-10 h-10 rounded-lg object-cover border border-brand-gold/40"
              />
              <span>{settings.agencyName}</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-3">
              {settings.tagline}. Promotional reels, store sponsorships, and full social media production.
            </p>
            {settings.gstin && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-dark border border-brand-gold/40 text-xs text-brand-gold font-semibold mb-4">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>GST Registered • {settings.gstin}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              {settings.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-lg bg-brand-dark border border-brand-border flex items-center justify-center text-gray-400 hover:text-brand-gold hover:border-brand-gold transition"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.socialLinks?.youtube && (
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-lg bg-brand-dark border border-brand-border flex items-center justify-center text-gray-400 hover:text-brand-gold hover:border-brand-gold transition"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><Link to="/" className="hover:text-brand-gold transition">Home</Link></li>
              <li><Link to="/about" className="hover:text-brand-gold transition">About Us</Link></li>
              <li><Link to="/portfolio" className="hover:text-brand-gold transition">Portfolio</Link></li>
              <li><Link to="/blog" className="hover:text-brand-gold transition">Blog &amp; Tips</Link></li>
              <li><Link to="/book" className="hover:text-brand-gold transition">Book Appointment</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Services</h3>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li><Link to="/services" className="hover:text-brand-gold transition">Store Promotion Videos</Link></li>
              <li><Link to="/services" className="hover:text-brand-gold transition">Instagram Reels</Link></li>
              <li><Link to="/services" className="hover:text-brand-gold transition">Brand Sponsorships</Link></li>
              <li><Link to="/services" className="hover:text-brand-gold transition">Video Editing &amp; Post</Link></li>
              <li><Link to="/contact" className="hover:text-brand-gold transition">Custom Campaigns</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Get In Touch</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-gold shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-gold shrink-0" />
                <span>{settings.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-border py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} {settings.agencyName}. All rights reserved.</p>
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-gray-400 hover:text-brand-gold transition"
          >
            Back to top <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>

      {whatsappClean && (
        <a
          href={`https://wa.me/${whatsappClean}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg flex items-center justify-center transition transform hover:scale-105"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      )}
    </>
  );
}
