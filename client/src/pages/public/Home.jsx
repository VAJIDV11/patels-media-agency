import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Film, Megaphone, Play, Sparkles, Star, Store, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import VideoModal from '../../components/portfolio/VideoModal';
import Reveal from '../../components/common/Reveal';

const partnerBrands = [
  'Urban Threads',
  'Cafe Aroma',
  'StyleHub',
  'FreshMart',
  'Glow Studio',
  'TechZone',
  'Royal Sweets',
  'FitLife Gym',
];

export default function Home() {
  const { settings } = useSite();
  const [services, setServices] = useState([]);
  const [videos, setVideos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    api.get('/services').then((r) => setServices(r.data.services || [])).catch(() => {});
    api.get('/videos?featured=true&limit=6').then((r) => setVideos(r.data.videos || [])).catch(() => {});
    api.get('/reviews').then((r) => setReviews((r.data.reviews || []).slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-brand-border">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-gold/15 border border-brand-gold/30 text-brand-gold text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Instagram Reels &amp; Store Promotions Agency
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-6">
              {settings.tagline}
            </h1>
            <p className="text-gray-400 text-lg leading-relaxed mb-8 max-w-xl">
              {settings.aboutStory}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm transition"
              >
                Book a Promotion
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-brand-border hover:border-brand-gold text-white font-semibold text-sm transition"
              >
                <Play className="w-4 h-4 text-brand-gold" />
                Watch Our Work
              </Link>
            </div>
          </div>

          <div className="relative animate-float-slow">
            <div className="bg-brand-card border border-brand-border rounded-3xl p-6 shadow-2xl card-float">
              <div className="aspect-[4/3] rounded-2xl bg-brand-dark border border-brand-border relative overflow-hidden">
                <img
                  src="/hero-roadmap.jpg"
                  alt="Shop to Viral Video Roadmap"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4">
                  <p className="text-xs font-semibold text-brand-gold uppercase tracking-wider">
                    Shop → Shoot → Edit → Video Viral
                  </p>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Scroll-stopping reels built for local stores &amp; growing brands.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-brand-dark rounded-xl p-3 text-center border border-brand-border">
                  <Store className="w-5 h-5 text-brand-gold mx-auto mb-1" />
                  <span className="text-xs text-gray-300">Store Shoots</span>
                </div>
                <div className="bg-brand-dark rounded-xl p-3 text-center border border-brand-border">
                  <Megaphone className="w-5 h-5 text-brand-gold mx-auto mb-1" />
                  <span className="text-xs text-gray-300">Sponsorships</span>
                </div>
                <div className="bg-brand-dark rounded-xl p-3 text-center border border-brand-border">
                  <TrendingUp className="w-5 h-5 text-brand-gold mx-auto mb-1" />
                  <span className="text-xs text-gray-300">Viral Reels</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-brand-card border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-brand-gold">{settings.stats?.brandsPromoted || 150}+</p>
            <p className="text-sm text-gray-400 mt-1">Brands &amp; Shops Promoted</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-brand-gold">{settings.stats?.videosCreated || 600}+</p>
            <p className="text-sm text-gray-400 mt-1">Videos &amp; Reels Created</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-brand-gold">{settings.stats?.totalReach || '5M+'}</p>
            <p className="text-sm text-gray-400 mt-1">Organic Social Reach</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-brand-gold">{settings.stats?.happyClients || 130}+</p>
            <p className="text-sm text-gray-400 mt-1">Happy Business Owners</p>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">What We Do</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2">Promotional Packages</h2>
          </div>
          <Link to="/services" className="text-sm font-semibold text-brand-gold hover:underline inline-flex items-center gap-1">
            View all services <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((svc, idx) => (
            <Reveal key={svc._id} delay={idx * 90}>
              <div className="bg-brand-card border border-brand-border rounded-2xl p-6 flex flex-col h-full card-float">
              <span className="inline-block self-start px-3 py-1 rounded-full text-xs font-semibold bg-brand-gold/15 text-brand-gold mb-4">
                {svc.tier}
              </span>
              <h3 className="text-xl font-bold mb-2">{svc.title}</h3>
              <p className="text-gray-400 text-sm mb-5 flex-1">{svc.description}</p>
              <div className="text-2xl font-extrabold text-white mb-4">
                ₹{svc.price?.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-gray-400 ml-1">/ {svc.duration}</span>
              </div>
              <ul className="space-y-2 mb-6 text-sm text-gray-300">
                {(svc.features || []).slice(0, 4).map((f, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/book"
                state={{ serviceId: svc._id }}
                className="w-full text-center py-2.5 rounded-xl bg-brand-dark border border-brand-border hover:border-brand-gold text-sm font-semibold transition"
              >
                Book This Package
              </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured Portfolio */}
      <section className="bg-brand-card/50 border-y border-brand-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Our Work</span>
              <h2 className="text-3xl sm:text-4xl font-bold mt-2">Featured Promotions</h2>
            </div>
            <Link to="/portfolio" className="text-sm font-semibold text-brand-gold hover:underline inline-flex items-center gap-1">
              Explore full portfolio <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {videos.length === 0 ? (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-12 text-center text-gray-400">
              <Film className="w-10 h-10 text-brand-gold mx-auto mb-3" />
              <p className="text-white font-semibold mb-1">Portfolio videos coming soon</p>
              <p className="text-sm">Admins and team members can upload promotional reels from the dashboard.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video, idx) => (
                <Reveal key={video._id} delay={idx * 80}>
                  <button
                    onClick={() => setActiveVideo(video)}
                    className="w-full text-left group bg-brand-card border border-brand-border rounded-2xl overflow-hidden card-float"
                  >
                  <div className="aspect-video bg-brand-dark relative overflow-hidden">
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-dark to-brand-gold/20">
                        <Film className="w-10 h-10 text-brand-gold/70" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <span className="w-12 h-12 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center">
                        <Play className="w-5 h-5 fill-current" />
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-semibold text-brand-gold">{video.category}</span>
                    <h3 className="text-lg font-bold text-white mt-1 line-clamp-1">{video.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      {video.brandName ? `${video.brandName} • ` : ''}{video.views || 0} views
                    </p>
                  </div>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Partner Brands Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <p className="text-center text-xs uppercase tracking-widest text-gray-500 mb-6">
          Trusted by Local Stores &amp; Growing Brands
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {partnerBrands.map((brand) => (
            <div
              key={brand}
              className="bg-brand-card border border-brand-border rounded-xl py-3 px-2 text-center text-xs font-semibold text-gray-300"
            >
              {brand}
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Testimonials</span>
            <h2 className="text-3xl font-bold mt-2">What Store Owners Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div key={rev._id} className="bg-brand-card border border-brand-border rounded-2xl p-6">
                <div className="flex gap-1 text-brand-gold mb-3">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">&ldquo;{rev.comment}&rdquo;</p>
                <p className="text-sm font-semibold text-white">{rev.userId?.name || 'Client'}</p>
                {rev.businessName && <p className="text-xs text-gray-500">{rev.businessName}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Meet the Founder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <Reveal>
          <div className="bg-brand-card border border-brand-border rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8 card-float">
          <img
            src="/founder.jpg"
            alt="Mohammad Sami Patel"
            className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl object-cover border-2 border-brand-gold/60 shadow-xl shrink-0"
          />
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
                Founder &amp; Creative Director
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-gold/15 text-brand-gold border border-brand-gold/30">
                6–7+ Years Experience
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Mohammad Sami Patel</h2>
            <p className="text-sm text-gray-400 max-w-2xl mb-4">
              Creator, director, and lead video editor helping retail shops and brands turn everyday products into high-retention Instagram Reels.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              {[
                'High-Retention Reel Cuts',
                'Cinematic Color Grading',
                'Sound Design & Motion Captions',
                '450+ Store Campaigns Directed',
              ].map((highlight) => (
                <span
                  key={highlight}
                  className="px-3 py-1 rounded-lg bg-brand-dark border border-brand-border text-xs text-gray-300"
                >
                  {highlight}
                </span>
              ))}
            </div>
          </div>
          </div>
        </Reveal>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-gradient-to-r from-brand-gold/20 via-brand-card to-brand-card border border-brand-gold/40 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Ready to Promote Your Store or Brand?</h2>
            <p className="text-gray-400 text-sm max-w-xl">
              Book a 1-on-1 consultation or shoot slot with {settings.agencyName} and turn viewers into customers.
            </p>
          </div>
          <Link
            to="/book"
            className="shrink-0 px-6 py-3.5 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm transition"
          >
            Book Appointment Now
          </Link>
        </div>
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
