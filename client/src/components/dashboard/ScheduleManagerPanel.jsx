import { useEffect, useState } from 'react';
import { CalendarClock, MapPin, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function ScheduleManagerPanel({ teamMembers }) {
  const [schedules, setSchedules] = useState([]);
  const [form, setForm] = useState({
    title: '',
    clientName: '',
    location: '',
    shootDate: '',
    shootTime: '10:00 AM',
    description: '',
    assignedMembers: [],
  });

  const loadSchedules = async () => {
    try {
      const { data } = await api.get('/schedules');
      setSchedules(data.schedules || []);
    } catch {
      toast.error('Failed to load shoot schedules');
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const toggleMember = (id) => {
    setForm((prev) => ({
      ...prev,
      assignedMembers: prev.assignedMembers.includes(id)
        ? prev.assignedMembers.filter((m) => m !== id)
        : [...prev.assignedMembers, id],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/schedules', form);
      toast.success(data.message);
      setForm({
        title: '',
        clientName: '',
        location: '',
        shootDate: '',
        shootTime: '10:00 AM',
        description: '',
        assignedMembers: [],
      });
      loadSchedules();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create schedule');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/schedules/${id}`, { status });
      toast.success('Schedule updated');
      loadSchedules();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/schedules/${id}`);
      toast.success('Schedule deleted');
      loadSchedules();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-brand-gold" />
          Schedule a Shoot
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Shoot Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder="Client / Store Name"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            required
            placeholder="Shoot Location *"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="date"
            required
            value={form.shootDate}
            onChange={(e) => setForm({ ...form, shootDate: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            required
            placeholder="Shoot Time (e.g. 10:30 AM)"
            value={form.shootTime}
            onChange={(e) => setForm({ ...form, shootTime: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <p className="text-xs text-gray-400 mb-2">Assign Team Members:</p>
          <div className="flex flex-wrap gap-2">
            {teamMembers.map((m) => {
              const selected = form.assignedMembers.includes(m._id);
              return (
                <button
                  type="button"
                  key={m._id}
                  onClick={() => toggleMember(m._id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    selected
                      ? 'bg-brand-gold border-brand-gold text-brand-dark'
                      : 'bg-brand-dark border-brand-border text-gray-300'
                  }`}
                >
                  {m.name} {m.teamTitle ? `(${m.teamTitle})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          rows={2}
          placeholder="Shoot brief, equipment notes, or deliverables..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full bg-brand-dark border border-brand-border rounded-lg px-3 py-2 text-sm text-white"
        />

        <button type="submit" className="px-5 py-2 rounded-xl bg-brand-gold text-brand-dark font-bold text-sm">
          Create Shoot Schedule
        </button>
      </form>

      <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
        <h3 className="text-lg font-bold">Upcoming &amp; Past Shoots ({schedules.length})</h3>
        {schedules.length === 0 ? (
          <p className="text-sm text-gray-400">No shoots scheduled yet.</p>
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
                {s.assignedMembers?.length > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    Assigned: {s.assignedMembers.map((m) => m.name).join(', ')}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={s.status}
                  onChange={(e) => handleStatusChange(s._id, e.target.value)}
                  className="bg-brand-card border border-brand-border rounded-lg px-2.5 py-1.5 text-xs text-brand-gold font-semibold"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <button onClick={() => handleDelete(s._id)} className="text-gray-400 hover:text-red-400 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
