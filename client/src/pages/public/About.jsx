import { useEffect, useState } from 'react';
import { Award, Camera, CheckCircle2, Film, Lightbulb, Rocket, Users } from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';

const processSteps = [
  { icon: Lightbulb, title: '1. Consult', desc: 'Understand your store, offer, and target audience.' },
  { icon: CheckCircle2, title: '2. Plan & Script', desc: 'Craft a hook-driven concept designed for Instagram.' },
  { icon: Camera, title: '3. On-Site Shoot', desc: 'Professional filming at your shop or studio.' },
  { icon: Film, title: '4. Edit & Grade', desc: 'Fast-paced cuts, captions, trending audio & color.' },
  { icon: Rocket, title: '5. Publish', desc: 'Strategic posting with tags, collabs & stories.' },
  { icon: Award, title: '6. Results', desc: 'Track views, shares, and store footfall growth.' },
];

export default function About() {
  const { settings } = useSite();
  const [team, setTeam] = useState([]);

  useEffect(() => {
    api.get('/admin/team/public').then((r) => setTeam(r.data.team || [])).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      {/* Story */}
      <section className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Our Story</span>
        <h1 className="text-4xl sm:text-5xl font-extrabold mt-2 mb-6">About {settings.agencyName}</h1>
        <p className="text-gray-300 text-lg leading-relaxed mb-4">{settings.aboutStory}</p>
        <p className="text-gray-400 leading-relaxed">
          Whether you run a local boutique, cafe, electronics store, or lifestyle brand, we turn everyday store visits into high-retention Instagram Reels and sponsored campaigns that customers actually remember.
        </p>
      </section>

      {/* Process */}
      <section>
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">How We Work</span>
          <h2 className="text-3xl font-bold mt-2">Our 6-Step Creative Process</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {processSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="bg-brand-card border border-brand-border rounded-2xl p-6">
                <div className="w-10 h-10 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-sm text-gray-400">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team Directory */}
      <section>
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">The Crew</span>
          <h2 className="text-3xl font-bold mt-2">Meet Our Team</h2>
        </div>
        {team.length === 0 ? (
          <div className="bg-brand-card border border-brand-border rounded-2xl p-10 text-center text-gray-400">
            <Users className="w-8 h-8 text-brand-gold mx-auto mb-2" />
            <p className="text-sm">Team members added by Admin will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member._id} className="bg-brand-card border border-brand-border rounded-2xl p-6 text-center">
                <div className="w-20 h-20 rounded-full bg-brand-gold/20 text-brand-gold font-bold text-2xl flex items-center justify-center mx-auto mb-4 overflow-hidden">
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                  ) : (
                    member.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <h3 className="font-bold text-lg">{member.name}</h3>
                <p className="text-xs text-brand-gold font-semibold mt-1">
                  {member.teamTitle || (member.role === 'admin' ? 'Founder & Creator' : 'Team Member')}
                </p>
                {member.bio && <p className="text-xs text-gray-400 mt-3 line-clamp-3">{member.bio}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
