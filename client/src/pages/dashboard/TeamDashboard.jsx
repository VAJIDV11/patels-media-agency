import { useEffect, useState } from 'react';
import { BookOpen, Calendar, CalendarClock, CheckSquare, Film, LayoutDashboard, MapPin, UserCog, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatsCard from '../../components/dashboard/StatsCard';
import VideoManagerPanel from '../../components/dashboard/VideoManagerPanel';
import BlogManagerPanel from '../../components/dashboard/BlogManagerPanel';
import ProfilePanel from '../../components/dashboard/ProfilePanel';

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'schedules', label: 'My Schedules', icon: CalendarClock },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'bookings', label: 'Assigned Bookings', icon: Calendar },
  { id: 'clients', label: 'Clients', icon: Users },
  { id: 'videos', label: 'Upload Videos', icon: Film },
  { id: 'blog', label: 'Blog Drafts', icon: BookOpen },
  { id: 'profile', label: 'My Profile', icon: UserCog },
];

export default function TeamDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [schedules, setSchedules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState([]);

  const loadData = async () => {
    try {
      const [sRes, scRes, tRes, bRes, cRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/schedules'),
        api.get('/tasks'),
        api.get('/bookings'),
        api.get('/admin/users?role=user'),
      ]);
      setStats(sRes.data.stats || {});
      setSchedules(scRes.data.schedules || []);
      setTasks(tRes.data.tasks || []);
      setBookings(bRes.data.bookings || []);
      setClients(cRes.data.users || []);
    } catch {
      toast.error('Failed to load team data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateTaskStatus = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status });
      toast.success(`Task marked ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update task');
    }
  };

  const updateScheduleStatus = async (id, status) => {
    try {
      await api.put(`/schedules/${id}`, { status });
      toast.success(`Shoot marked ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update schedule');
    }
  };

  return (
    <DashboardLayout title="Team Workspace" navItems={navItems} activeTab={tab} onTabChange={setTab}>
      {tab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatsCard label="Assigned Shoots" value={schedules.length} icon={CalendarClock} />
          <StatsCard label="My Tasks" value={stats.myTasks} icon={CheckSquare} hint={`${stats.pendingTasks || 0} pending`} />
          <StatsCard label="Assigned Bookings" value={stats.assignedBookings} icon={Calendar} />
          <StatsCard label="My Uploaded Videos" value={stats.myVideos} icon={Film} />
        </div>
      )}

      {tab === 'schedules' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">My Shoot Schedules ({schedules.length})</h2>
          {schedules.length === 0 ? (
            <p className="text-sm text-gray-400">No shoots scheduled for you yet.</p>
          ) : (
            schedules.map((s) => (
              <div key={s._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">
                    {s.title} {s.clientName ? `• ${s.clientName}` : ''}
                  </p>
                  <p className="text-xs text-brand-gold mt-1 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {s.location} • {new Date(s.shootDate).toDateString()} at {s.shootTime}
                  </p>
                  {s.description && <p className="text-xs text-gray-400 mt-1">{s.description}</p>}
                </div>
                <select
                  value={s.status}
                  onChange={(e) => updateScheduleStatus(s._id, e.target.value)}
                  className="bg-brand-card border border-brand-border rounded-lg px-3 py-1.5 text-xs text-brand-gold font-semibold"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'tasks' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">My Assigned Tasks ({tasks.length})</h2>
          {tasks.length === 0 ? (
            <p className="text-sm text-gray-400">No tasks assigned yet.</p>
          ) : (
            tasks.map((t) => (
              <div key={t._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{t.title}</p>
                  <p className="text-xs text-gray-400">
                    Priority: {t.priority} {t.deadline ? `• Due ${new Date(t.deadline).toDateString()}` : ''}
                  </p>
                  {t.description && <p className="text-xs text-gray-300 mt-1">{t.description}</p>}
                </div>
                <select
                  value={t.status}
                  onChange={(e) => updateTaskStatus(t._id, e.target.value)}
                  className="bg-brand-card border border-brand-border rounded-lg px-3 py-1.5 text-xs text-brand-gold font-semibold"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">Assigned Client Bookings ({bookings.length})</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-gray-400">No bookings assigned to you yet.</p>
          ) : (
            bookings.map((b) => (
              <div key={b._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">{b.serviceId?.title} — {b.userId?.name}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(b.appointmentDate).toDateString()} • {b.timeSlot} • {b.meetingType}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs bg-brand-gold/20 text-brand-gold font-semibold">
                  {b.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'clients' && (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold">Client Directory ({clients.length})</h2>
          {clients.map((c) => (
            <div key={c._id} className="p-4 rounded-xl bg-brand-dark border border-brand-border">
              <p className="font-semibold text-white">{c.name}</p>
              <p className="text-xs text-gray-400">
                {c.email} {c.phone ? `• ${c.phone}` : ''} {c.businessName ? `• ${c.businessName}` : ''}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'videos' && <VideoManagerPanel isAdmin={false} />}
      {tab === 'blog' && <BlogManagerPanel isAdmin={false} />}
      {tab === 'profile' && <ProfilePanel />}
    </DashboardLayout>
  );
}
