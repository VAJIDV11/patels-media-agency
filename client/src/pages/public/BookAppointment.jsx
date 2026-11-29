import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarCheck, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export default function BookAppointment() {
  const { user, getDashboardPath } = useAuth();
  const { settings } = useSite();
  const location = useLocation();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState(settings.bookingSlots || ['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM']);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [form, setForm] = useState({
    serviceId: location.state?.serviceId || '',
    appointmentDate: '',
    timeSlot: settings.bookingSlots?.[0] || '10:00 AM',
    meetingType: 'Video Call',
    businessName: user?.businessName || '',
    budgetRange: '₹5,000 - ₹15,000',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/services').then((r) => {
      const list = r.data.services || [];
      setServices(list);
      if (!form.serviceId && list[0]) {
        setForm((prev) => ({ ...prev, serviceId: list[0]._id }));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.appointmentDate) return;
    api
      .get(`/bookings/available-slots?date=${form.appointmentDate}`)
      .then((r) => {
        setSlots(r.data.slots || []);
        setBookedSlots(r.data.bookedSlots || []);
      })
      .catch(() => {});
  }, [form.appointmentDate]);

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (bookedSlots.includes(form.timeSlot)) {
      return toast.error('Selected time slot is already booked');
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', form);
      toast.success(data.message);
      navigate(getDashboardPath(user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Schedule</span>
        <h1 className="text-4xl font-extrabold mt-2 mb-3">Book an Appointment</h1>
        <p className="text-gray-400">
          Pick a promotional package, preferred date, and available time slot to connect with our team.
        </p>
      </div>

      {!user ? (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-10 text-center">
          <Lock className="w-10 h-10 text-brand-gold mx-auto mb-3" />
          <h2 className="text-xl font-bold mb-2">Sign in to Book Your Slot</h2>
          <p className="text-gray-400 text-sm mb-6">
            Create a free client account or sign in so you can track and manage your appointments.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/login" className="px-6 py-2.5 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
              Sign In
            </Link>
            <Link to="/register" className="px-6 py-2.5 rounded-xl border border-brand-border text-sm text-white">
              Register
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-brand-card border border-brand-border rounded-2xl p-7 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Select Service</label>
            <select
              required
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
            >
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title} — ₹{s.price?.toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Preferred Date</label>
              <input
                type="date"
                required
                min={today}
                value={form.appointmentDate}
                onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Meeting Type</label>
              <select
                value={form.meetingType}
                onChange={(e) => setForm({ ...form, meetingType: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              >
                <option value="Video Call">Video Call</option>
                <option value="In-Person">In-Person (Store Visit)</option>
                <option value="Phone Call">Phone Call</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Available Time Slots</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {slots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const selected = form.timeSlot === slot && !isBooked;
                return (
                  <button
                    type="button"
                    key={slot}
                    disabled={isBooked}
                    onClick={() => setForm({ ...form, timeSlot: slot })}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition ${
                      isBooked
                        ? 'bg-brand-dark/50 border-brand-border text-gray-600 line-through cursor-not-allowed'
                        : selected
                        ? 'bg-brand-gold border-brand-gold text-brand-dark'
                        : 'bg-brand-dark border-brand-border text-gray-300 hover:border-brand-gold'
                    }`}
                  >
                    {slot} {isBooked ? '(Booked)' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Store / Brand Name</label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="Your Store Name"
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Campaign Notes</label>
            <textarea
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Share details about your store location, products, or target launch date..."
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm transition disabled:opacity-50"
          >
            <CalendarCheck className="w-4 h-4" />
            {submitting ? 'Submitting Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      )}
    </div>
  );
}
