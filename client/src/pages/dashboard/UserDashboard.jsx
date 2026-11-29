import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Inbox, LayoutDashboard, Star, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatsCard from '../../components/dashboard/StatsCard';
import ProfilePanel from '../../components/dashboard/ProfilePanel';

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'My Bookings', icon: Calendar },
  { id: 'messages', label: 'My Messages', icon: Inbox },
  { id: 'review', label: 'Submit Review', icon: Star },
  { id: 'profile', label: 'My Profile', icon: UserCog },
];

export default function UserDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', businessName: '' });

  const loadData = async () => {
    try {
      const [sRes, bRes, mRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/bookings'),
        api.get('/contacts'),
      ]);
      setStats(sRes.data.stats || {});
      setBookings(bRes.data.bookings || []);
      setMessages(mRes.data.contacts || []);
    } catch {
      toast.error('Failed to load your dashboard');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancelBooking = async (id) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: 'Cancelled' });
      toast.success('Booking cancelled');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel booking');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/reviews', reviewForm);
      toast.success(data.message);
      setReviewForm({ rating: 5, comment: '', businessName: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  return (
    <DashboardLayout title="Client Portal" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <StatsCard label="Total Bookings" value={stats.myBookings} icon={Calendar} />
            <StatsCard label="Pending Approval" value={stats.pendingBookings} icon={Calendar} />
            <StatsCard label="My Inquiries" value={stats.myMessages} icon={Inbox} />
          </div>
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Ready for your next store promotion?</h2>
              <p className="text-sm text-gray-400">Schedule a new shoot or consultation slot in seconds.</p>
            </div>
            <Link to="/book" className="px-5 py-2.5 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
              Book Appointment
            </Link>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">My Appointments ({bookings.length})</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-gray-400">You have no bookings yet.</p>
          ) : (
            bookings.map((b) => (
              <div key={b._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{b.serviceId?.title}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(b.appointmentDate).toDateString()} • {b.timeSlot} • {b.meetingType}
                  </p>
                  {b.adminNotes && <p className="text-xs text-brand-gold mt-1">Agency Note: {b.adminNotes}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full text-xs bg-brand-gold/20 text-brand-gold font-semibold">
                    {b.status}
                  </span>
                  {b.status === 'Pending' && (
                    <button
                      onClick={() => handleCancelBooking(b._id)}
                      className="px-3 py-1 rounded-lg border border-red-500/40 text-xs text-red-400 hover:bg-red-500/10"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'messages' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">My Contact Inquiries ({messages.length})</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-gray-400">No messages sent yet.</p>
          ) : (
            messages.map((m) => (
              <div key={m._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border space-y-2">
                <p className="font-semibold text-white">{m.subject}</p>
                <p className="text-sm text-gray-400">{m.message}</p>
                {m.reply && (
                  <p className="text-xs text-emerald-400 pt-2 border-t border-brand-border">
                    Agency Reply: {m.reply}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'review' && (
        <form onSubmit={handleReviewSubmit} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4 max-w-xl">
          <h2 className="text-lg font-bold">Share Your Experience</h2>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Rating</label>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Store / Business Name</label>
            <input
              type="text"
              value={reviewForm.businessName}
              onChange={(e) => setReviewForm({ ...reviewForm, businessName: e.target.value })}
              placeholder="Your Store Name"
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Your Review</label>
            <textarea
              rows={4}
              required
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="How did our promotional videos help your business?"
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
            Submit Review
          </button>
        </form>
      )}

      {tab === 'profile' && <ProfilePanel />}
    </DashboardLayout>
  );
}
