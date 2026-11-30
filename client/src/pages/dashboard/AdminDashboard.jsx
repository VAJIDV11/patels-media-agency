import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarClock,
  Check,
  CheckSquare,
  Film,
  Inbox,
  LayoutDashboard,
  Package,
  Pencil,
  Settings,
  Star,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatsCard from '../../components/dashboard/StatsCard';
import VideoManagerPanel from '../../components/dashboard/VideoManagerPanel';
import BlogManagerPanel from '../../components/dashboard/BlogManagerPanel';
import ProfilePanel from '../../components/dashboard/ProfilePanel';
import ScheduleManagerPanel from '../../components/dashboard/ScheduleManagerPanel';

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'schedules', label: 'Shoot Schedule', icon: CalendarClock },
  { id: 'portfolio', label: 'Portfolio', icon: Film },
  { id: 'team', label: 'Team', icon: UserCheck },
  { id: 'users', label: 'Clients / Users', icon: Users },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'services', label: 'Services', icon: Package },
  { id: 'blog', label: 'Blog', icon: BookOpen },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'inbox', label: 'Contact Inbox', icon: Inbox },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'profile', label: 'My Profile', icon: UserCog },
];

export default function AdminDashboard() {
  const { settings, refreshSettings } = useSite();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [contacts, setContacts] = useState([]);

  const [teamForm, setTeamForm] = useState({ name: '', email: '', password: '', teamTitle: 'Video Editor' });
  const [taskForm, setTaskForm] = useState({ title: '', assignedTo: '', priority: 'Medium', deadline: '', description: '' });
  const [svcForm, setSvcForm] = useState({
    title: '',
    price: '',
    duration: '2-3 Days',
    tier: 'Standard',
    description: '',
    featuresText: '',
  });
  const [editingSvcId, setEditingSvcId] = useState(null);
  const [siteForm, setSiteForm] = useState(settings);
  const [replyMap, setReplyMap] = useState({});

  const loadAll = async () => {
    try {
      const [sRes, bRes, uRes, tRes, svRes, rRes, cRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/bookings'),
        api.get('/admin/users'),
        api.get('/tasks'),
        api.get('/services?all=true'),
        api.get('/reviews?all=true'),
        api.get('/contacts'),
      ]);
      setStats(sRes.data.stats || {});
      setBookings(bRes.data.bookings || []);
      setUsers(uRes.data.users || []);
      setTasks(tRes.data.tasks || []);
      setServices(svRes.data.services || []);
      setReviews(rRes.data.reviews || []);
      setContacts(cRes.data.contacts || []);
    } catch {
      toast.error('Failed to load dashboard data');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  const teamMembers = users.filter((u) => u.role === 'team' || u.role === 'admin');
  const clientUsers = users.filter((u) => u.role === 'user');

  const updateBooking = async (id, payload) => {
    try {
      await api.put(`/bookings/${id}/status`, payload);
      toast.success('Booking updated');
      loadAll();
    } catch {
      toast.error('Failed to update booking');
    }
  };

  const handleAddTeam = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/team', teamForm);
      toast.success(data.message);
      setTeamForm({ name: '', email: '', password: '', teamTitle: 'Video Editor' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add team member');
    }
  };

  const toggleUserActive = async (u) => {
    try {
      await api.put(`/admin/users/${u._id}`, { isActive: !u.isActive });
      toast.success('User status updated');
      loadAll();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/tasks', taskForm);
      toast.success(data.message);
      setTaskForm({ title: '', assignedTo: '', priority: 'Medium', deadline: '', description: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create task');
    }
  };

  const resetSvcForm = () => {
    setEditingSvcId(null);
    setSvcForm({ title: '', price: '', duration: '2-3 Days', tier: 'Standard', description: '', featuresText: '' });
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    const payload = {
      title: svcForm.title,
      price: Number(svcForm.price),
      duration: svcForm.duration,
      tier: svcForm.tier,
      description: svcForm.description,
      features: svcForm.featuresText
        ? svcForm.featuresText.split(',').map((f) => f.trim()).filter(Boolean)
        : [],
    };
    try {
      if (editingSvcId) {
        await api.put(`/services/${editingSvcId}`, payload);
        toast.success('Service updated');
      } else {
        await api.post('/services', payload);
        toast.success('Service added');
      }
      resetSvcForm();
      loadAll();
    } catch {
      toast.error(editingSvcId ? 'Failed to update service' : 'Failed to add service');
    }
  };

  const startEditService = (svc) => {
    setEditingSvcId(svc._id);
    setSvcForm({
      title: svc.title || '',
      price: svc.price ?? '',
      duration: svc.duration || '2-3 Days',
      tier: svc.tier || 'Standard',
      description: svc.description || '',
      featuresText: (svc.features || []).join(', '),
    });
  };

  const handleDeleteService = async (id) => {
    try {
      await api.delete(`/services/${id}`);
      toast.success('Service deleted');
      loadAll();
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleReviewAction = async (id, isApproved) => {
    try {
      await api.put(`/reviews/${id}`, { isApproved });
      toast.success(isApproved ? 'Review approved' : 'Review hidden');
      loadAll();
    } catch {
      toast.error('Action failed');
    }
  };

  const handleReplyContact = async (id) => {
    const reply = replyMap[id];
    if (!reply) return;
    try {
      await api.put(`/contacts/${id}/reply`, { reply });
      toast.success('Reply sent via email');
      setReplyMap({ ...replyMap, [id]: '' });
      loadAll();
    } catch {
      toast.error('Reply failed');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', siteForm);
      toast.success('Site settings saved');
      refreshSettings();
    } catch {
      toast.error('Failed to save settings');
    }
  };

  return (
    <DashboardLayout title="Admin Control Center" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatsCard label="Total Clients" value={stats.usersCount} icon={Users} />
            <StatsCard label="Team Members" value={stats.teamCount} icon={UserCheck} />
            <StatsCard label="Portfolio Videos" value={stats.videosCount} icon={Film} />
            <StatsCard
              label="Total Bookings"
              value={stats.bookingsCount}
              icon={Calendar}
              hint={`${stats.pendingBookings || 0} pending approval`}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <StatsCard label="Pending Reviews" value={stats.pendingReviews} icon={Star} />
            <StatsCard label="Unread Messages" value={stats.unreadContacts} icon={Inbox} />
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold">All Appointments ({bookings.length})</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-gray-400">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b._id}
                  className="p-4 rounded-xl bg-brand-dark border border-brand-border flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {b.serviceId?.title || 'Service'} —{' '}
                      <span className="text-brand-gold">{b.userId?.name}</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(b.appointmentDate).toDateString()} • {b.timeSlot} • {b.meetingType} •{' '}
                      {b.businessName || b.userId?.email}
                    </p>
                    {b.notes && <p className="text-xs text-gray-300 mt-2">Note: {b.notes}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={b.assignedTeamMember?._id || ''}
                      onChange={(e) => updateBooking(b._id, { assignedTeamMember: e.target.value })}
                      className="bg-brand-card border border-brand-border rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="">Assign Team...</option>
                      {teamMembers.map((m) => (
                        <option key={m._id} value={m._id}>{m.name}</option>
                      ))}
                    </select>
                    <span className="px-2.5 py-1 rounded-full text-xs bg-brand-gold/20 text-brand-gold font-semibold">
                      {b.status}
                    </span>
                    <button
                      onClick={() => updateBooking(b._id, { status: 'Approved' })}
                      className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updateBooking(b._id, { status: 'Rejected' })}
                      className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'schedules' && <ScheduleManagerPanel teamMembers={teamMembers} />}

      {tab === 'portfolio' && <VideoManagerPanel isAdmin />}

      {tab === 'team' && (
        <div className="space-y-6">
          <form onSubmit={handleAddTeam} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold">Add / Promote Team Member</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={teamForm.name}
                onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={teamForm.email}
                onChange={(e) => setTeamForm({ ...teamForm, email: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                type="password"
                required
                placeholder="Initial Password (min 8)"
                value={teamForm.password}
                onChange={(e) => setTeamForm({ ...teamForm, password: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Title (e.g. Videographer)"
                value={teamForm.teamTitle}
                onChange={(e) => setTeamForm({ ...teamForm, teamTitle: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
              Add Team Member
            </button>
          </form>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Team Directory ({teamMembers.length})</h3>
            <div className="space-y-3">
              {teamMembers.map((m) => (
                <div key={m._id} className="flex items-center justify-between p-4 rounded-xl bg-brand-dark border border-brand-border">
                  <div>
                    <p className="font-semibold text-white">{m.name}</p>
                    <p className="text-xs text-gray-400">
                      {m.email} • <span className="text-brand-gold">{m.teamTitle || m.role}</span>
                    </p>
                  </div>
                  {m.role !== 'admin' && (
                    <button
                      onClick={() => toggleUserActive(m)}
                      className="px-3 py-1 rounded-lg border border-brand-border text-xs text-gray-300"
                    >
                      {m.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Registered Clients ({clientUsers.length})</h2>
          {clientUsers.length === 0 ? (
            <p className="text-sm text-gray-400">No registered clients yet.</p>
          ) : (
            <div className="space-y-3">
              {clientUsers.map((u) => (
                <div key={u._id} className="flex items-center justify-between p-4 rounded-xl bg-brand-dark border border-brand-border">
                  <div>
                    <p className="font-semibold text-white">{u.name}</p>
                    <p className="text-xs text-gray-400">
                      {u.email} {u.businessName ? `• ${u.businessName}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleUserActive(u)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      u.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Blocked'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'tasks' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateTask} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold">Assign Team Task</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Task Title"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <select
                required
                value={taskForm.assignedTo}
                onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="">Select Member...</option>
                {teamMembers.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              <input
                type="date"
                value={taskForm.deadline}
                onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
              Assign Task
            </button>
          </form>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <h3 className="text-lg font-bold">All Tasks ({tasks.length})</h3>
            {tasks.map((t) => (
              <div key={t._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">{t.title}</p>
                  <p className="text-xs text-gray-400">
                    Assigned to: {t.assignedTo?.name} • Priority: {t.priority}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs bg-brand-gold/20 text-brand-gold font-semibold">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'services' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateService} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold">{editingSvcId ? 'Edit Service Package' : 'Add Service Package'}</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Title"
                value={svcForm.title}
                onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                placeholder="Price (₹)"
                value={svcForm.price}
                onChange={(e) => setSvcForm({ ...svcForm, price: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                placeholder="Duration"
                value={svcForm.duration}
                onChange={(e) => setSvcForm({ ...svcForm, duration: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
              <select
                value={svcForm.tier}
                onChange={(e) => setSvcForm({ ...svcForm, tier: e.target.value })}
                className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="Basic">Basic</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Features (comma separated, e.g. 2h shoot, 1 Reel, Story mention)"
              value={svcForm.featuresText}
              onChange={(e) => setSvcForm({ ...svcForm, featuresText: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={2}
              required
              placeholder="Service description..."
              value={svcForm.description}
              onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
            />
            <div className="flex items-center gap-3">
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
                {editingSvcId ? 'Update Service' : 'Add Service'}
              </button>
              {editingSvcId && (
                <button
                  type="button"
                  onClick={resetSvcForm}
                  className="px-4 py-2 rounded-xl border border-brand-border text-sm text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            {services.map((s) => (
              <div key={s._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">
                    {s.title} — ₹{s.price?.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-400">{s.tier} • {s.duration}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => startEditService(s)}
                    title="Edit Service"
                    className="p-1.5 rounded-lg border border-brand-border text-gray-300 hover:text-brand-gold"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteService(s._id)}
                    title="Delete Service"
                    className="p-1.5 rounded-lg border border-brand-border text-gray-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'blog' && <BlogManagerPanel isAdmin />}

      {tab === 'reviews' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">Client Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-400">No reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">
                    {r.userId?.name || 'Client'} ({r.rating}★)
                  </p>
                  <p className="text-sm text-gray-300 mt-1">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReviewAction(r._id, !r.isApproved)}
                    className="px-3 py-1 rounded-lg border border-brand-border text-xs text-brand-gold"
                  >
                    {r.isApproved ? 'Approved' : 'Approve'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'inbox' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold">Contact Messages ({contacts.length})</h2>
          {contacts.length === 0 ? (
            <p className="text-sm text-gray-400">Inbox is empty.</p>
          ) : (
            contacts.map((c) => (
              <div key={c._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border space-y-3">
                <div className="flex justify-between">
                  <p className="font-semibold text-white">{c.subject} — {c.name}</p>
                  <span className="text-xs text-gray-500">{c.email}</span>
                </div>
                <p className="text-sm text-gray-300">{c.message}</p>
                {c.reply ? (
                  <p className="text-xs text-emerald-400">Replied: {c.reply}</p>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write email reply..."
                      value={replyMap[c._id] || ''}
                      onChange={(e) => setReplyMap({ ...replyMap, [c._id]: e.target.value })}
                      className="flex-1 bg-brand-card border border-brand-border rounded-lg px-3 py-1.5 text-sm text-white"
                    />
                    <button
                      onClick={() => handleReplyContact(c._id)}
                      className="px-4 py-1.5 rounded-lg bg-brand-gold text-brand-dark font-semibold text-xs"
                    >
                      Send Reply
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4 max-w-2xl">
          <h2 className="text-lg font-bold">Agency &amp; Website Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Agency Name</label>
              <input
                type="text"
                value={siteForm.agencyName || ''}
                onChange={(e) => setSiteForm({ ...siteForm, agencyName: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Phone</label>
              <input
                type="text"
                value={siteForm.phone || ''}
                onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Hero Tagline</label>
            <input
              type="text"
              value={siteForm.tagline || ''}
              onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">About Story</label>
            <textarea
              rows={3}
              value={siteForm.aboutStory || ''}
              onChange={(e) => setSiteForm({ ...siteForm, aboutStory: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Address</label>
              <input
                type="text"
                value={siteForm.address || ''}
                onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={siteForm.whatsapp || ''}
                onChange={(e) => setSiteForm({ ...siteForm, whatsapp: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">GSTIN</label>
              <input
                type="text"
                value={siteForm.gstNumber || ''}
                onChange={(e) => setSiteForm({ ...siteForm, gstNumber: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Instagram URL</label>
              <input
                type="url"
                value={siteForm.socialLinks?.instagram || ''}
                onChange={(e) =>
                  setSiteForm({
                    ...siteForm,
                    socialLinks: { ...siteForm.socialLinks, instagram: e.target.value },
                  })
                }
                className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
            Save Settings
          </button>
        </form>
      )}

      {tab === 'profile' && <ProfilePanel />}
    </DashboardLayout>
  );
}
