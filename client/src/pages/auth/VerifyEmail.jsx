import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MailCheck, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function VerifyEmail() {
  const { verifyEmail, resendOTP, getDashboardPath } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await verifyEmail({ email, otp });
      toast.success(data.message);
      navigate(getDashboardPath(data.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email) return toast.error('Please enter your email first');
    setResending(true);
    try {
      const data = await resendOTP(email);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-brand-card border border-brand-border rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-brand-gold/20 text-brand-gold flex items-center justify-center mx-auto mb-3">
            <MailCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">Verify Your Email</h1>
          <p className="text-gray-400 text-sm mt-1">Enter the 6-digit OTP sent to your email</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-brand-dark border border-brand-border rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">6-Digit OTP</label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full bg-brand-dark border border-brand-border rounded-lg pl-10 pr-4 py-2.5 text-center tracking-[0.5em] text-lg font-bold text-brand-gold focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {submitting ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        <div className="flex items-center justify-between text-sm mt-6">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="text-brand-gold hover:underline disabled:opacity-50"
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
          <Link to="/login" className="text-gray-400 hover:text-white">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
