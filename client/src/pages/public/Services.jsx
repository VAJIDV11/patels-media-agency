import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import api from '../../services/api';
import Reveal from '../../components/common/Reveal';

const faqs = [
  {
    q: 'How long does it take to deliver a store promotion video?',
    a: 'Most store promotion Reels are shot, edited, and delivered within 2 to 4 business days.',
  },
  {
    q: 'Do you handle both shooting and editing?',
    a: 'Yes! Our packages cover concept planning, on-location shooting, professional editing, color grading, and captions.',
  },
  {
    q: 'Can I book a custom sponsorship campaign?',
    a: 'Absolutely. You can book a consultation or message us through the Contact page for a tailored quote.',
  },
];

export default function Services() {
  const [services, setServices] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api.get('/services').then((r) => setServices(r.data.services || [])).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Services &amp; Pricing</span>
        <h1 className="text-4xl font-extrabold mt-2 mb-3">Packages Built for Growth</h1>
        <p className="text-gray-400 max-w-2xl mb-12">
          Transparent promotional packages for local shops, restaurants, fashion brands, and online stores.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((svc, idx) => (
            <Reveal key={svc._id} delay={idx * 90}>
              <div className="bg-brand-card border border-brand-border rounded-2xl p-7 flex flex-col h-full card-float">
              <span className="inline-block self-start px-3 py-1 rounded-full text-xs font-semibold bg-brand-gold/15 text-brand-gold mb-4">
                {svc.tier}
              </span>
              <h2 className="text-2xl font-bold mb-2">{svc.title}</h2>
              <p className="text-gray-400 text-sm mb-6 flex-1">{svc.description}</p>
              <div className="text-3xl font-extrabold mb-6">
                ₹{svc.price?.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-gray-400 ml-1">/ {svc.duration}</span>
              </div>
              <ul className="space-y-2.5 mb-8 text-sm text-gray-300">
                {(svc.features || []).map((f, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/book"
                state={{ serviceId: svc._id }}
                className="w-full text-center py-3 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm transition"
              >
                Book Now
              </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => (
            <div key={idx} className="bg-brand-card border border-brand-border rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-sm"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-brand-gold transition ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && <p className="px-5 pb-4 text-sm text-gray-400">{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
