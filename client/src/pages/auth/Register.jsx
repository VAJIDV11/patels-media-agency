import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Check, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    businessName: '',
    password: '',
    confirmPassword: '',
  });
  const [nameError, setNameError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const pwChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
  };
  const allPwValid = pwChecks.length && pwChecks.upper && pwChecks.lower && pwChecks.number;
  const passwordsMismatch = form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

  const handleNameChange = (value) => {
    if (/\d/.test(value)) {
      setNameError('Name cannot contain numbers');
      return;
    }
    setNameError('');
    setForm({ ...form, name: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[A-Za-z\s.'-]+$/.test(form.name.trim())) {
      return setNameError('Please enter a valid name using letters only');
    }
    if (!allPwValid) {
      return toast.error('Please meet all password criteria');
    }
    if (form.password !== form.confirmPassword) {
      return toast.error('Password did not match');
    }

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email,
        phone: form.phone,
        businessName: form.businessName,
        password: form.password,
      });
      toast.success(data.message);
      navigate('/verify-email', { state: { email: form.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-brand-card border border-brand-border rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 text-brand-gold font-heading font-bold text-xl mb-2">
            <img
              src="/logo.png"
              alt="Patel's Media"
              className="w-9 h-9 rounded-full object-cover border border-brand-gold/50"
            />
            Patel&apos;s Media
          </Link>
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400 text-sm mt-1">Register to book promotions &amp; track your campaigns</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="John Doe"
                className={`w-full bg-brand-dark border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none ${
                  nameError ? 'border-red-500' : 'border-brand-border focus:border-brand-gold'
                }`}
              />
            </div>
            {nameError && <p className="text-xs text-red-400 mt-1">{nameError}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Phone (Optional)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765..."
                  className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Store / Brand</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="My Store"
                  className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px]">
              {[
                { ok: pwChecks.length, label: 'Min 8 characters' },
                { ok: pwChecks.upper, label: '1 Uppercase (A-Z)' },
                { ok: pwChecks.lower, label: '1 Lowercase (a-z)' },
                { ok: pwChecks.number, label: '1 Number (0-9)' },
              ].map((c) => (
                <span key={c.label} className={`inline-flex items-center gap-1 ${c.ok ? 'text-emerald-400' : 'text-gray-500'}`}>
                  <Check className="w-3 h-3" />
                  {c.label}
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                className={`w-full bg-brand-dark border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none ${
                  passwordsMismatch ? 'border-red-500' : 'border-brand-border focus:border-brand-gold'
                }`}
              />
            </div>
            {passwordsMismatch && <p className="text-xs text-red-400 mt-1">Password did not match</p>}
          </div>

          <button
            type="submit"
            disabled={submitting || passwordsMismatch || !allPwValid}
            className="w-full bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-gold font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
