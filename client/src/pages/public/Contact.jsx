import { useState } from 'react';
import { Clock, FileText, Instagram, Mail, MapPin, Phone, Send, Youtube } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';

export default function Contact() {
  const { settings } = useSite();
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contacts', form);
      toast.success(data.message);
      setForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Contact Us</span>
        <h1 className="text-4xl font-extrabold mt-2 mb-3">Let&apos;s Talk About Your Brand</h1>
        <p className="text-gray-400 max-w-2xl">
          Have a store promotion idea or custom sponsorship inquiry? Send us a message directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-3 bg-brand-card border border-brand-border rounded-2xl p-7 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Phone (Optional)</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Subject</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Store promotion inquiry"
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Message</label>
            <textarea
              rows={5}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us about your shop, products, and goals..."
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm transition disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold">Agency Details</h2>
            <div className="flex items-start gap-3 text-sm text-gray-300">
              <MapPin className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Location</p>
                <p className="text-gray-400">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-gray-300">
              <Phone className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Phone</p>
                <p className="text-gray-400">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-gray-300">
              <Mail className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Email</p>
                <p className="text-gray-400">{settings.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-gray-300">
              <Clock className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Working Hours</p>
                <p className="text-gray-400">{settings.workingHours}</p>
              </div>
            </div>
            {settings.gstNumber && (
              <div className="flex items-start gap-3 text-sm text-gray-300">
                <FileText className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">GSTIN</p>
                  <p className="text-gray-400">{settings.gstNumber}</p>
                </div>
              </div>
            )}
            {settings.socialLinks?.instagram && (
              <div className="flex items-start gap-3 text-sm text-gray-300">
                <Instagram className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Instagram</p>
                  <a
                    href={settings.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-gold hover:underline"
                  >
                    @patels.media
                  </a>
                </div>
              </div>
            )}
            {settings.socialLinks?.youtube && (
              <div className="flex items-start gap-3 text-sm text-gray-300">
                <Youtube className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">YouTube</p>
                  <a
                    href={settings.socialLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-gold hover:underline"
                  >
                    @Techykatta
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
