import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePanel() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    businessName: user?.businessName || '',
    bio: user?.bio || '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/update-profile', form);
      toast.success(data.message);
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/change-password', pwForm);
      toast.success(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form onSubmit={handleProfileSave} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold">Profile Details</h2>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Phone</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Store / Business Name</label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-lg bg-brand-gold text-brand-dark font-semibold text-sm"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <form onSubmit={handlePasswordChange} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4 self-start">
        <h2 className="text-lg font-bold">Change Password</h2>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Current Password</label>
          <input
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">New Password</label>
          <input
            type="password"
            required
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <button type="submit" className="px-5 py-2 rounded-lg border border-brand-gold text-brand-gold font-semibold text-sm">
          Update Password
        </button>
      </form>
    </div>
  );
}
