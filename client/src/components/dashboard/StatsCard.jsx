export default function StatsCard({ label, value, icon: Icon, hint }) {
  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2">{value ?? 0}</p>
        {hint && <p className="text-xs text-brand-gold mt-1">{hint}</p>}
      </div>
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
