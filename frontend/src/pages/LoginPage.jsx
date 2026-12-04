import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingBag, Lock, Mail, ArrowRight, ShieldCheck, User, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1 = email, 2 = otp + new password
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setResetMsg('');
    try {
      const res = await api.post('/auth/forgot-password', { email: resetEmail });
      if (res.data?.success) {
        setResetMsg('6-digit OTP sent to your email!');
        setResetStep(2);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setResetMsg('');
    try {
      const res = await api.post('/auth/reset-password', {
        email: resetEmail,
        otp: resetOtp,
        newPassword
      });
      if (res.data?.success) {
        setResetMsg('Password reset! You can now sign in.');
        setForgotMode(false);
        setResetStep(1);
        setEmail(resetEmail);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  const { login, googleLogin } = useAuth();
  const googleBtnRef = useRef(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current) return;
    const initGoogle = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            setSubmitting(true);
            setErrorMsg('');
            const res = await googleLogin(response.credential);
            setSubmitting(false);
            if (res.success) {
              navigate(res.user.role === 'admin' ? '/admin' : (redirect ? `/${redirect}` : '/'));
            } else {
              setErrorMsg(res.message);
            }
          }
        });
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: '100%',
          text: 'continue_with'
        });
      }
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogle;
      document.body.appendChild(script);
    }
  }, [googleClientId]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    const res = await login(email, password);
    setSubmitting(false);

    if (res.success) {
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else if (redirect) {
        navigate(`/${redirect}`);
      } else {
        navigate('/');
      }
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white shadow-md">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <span className="text-2xl font-bold font-heading bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
            CinoCart
          </span>
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
          Sign In to Your Account
        </h1>
        <p className="text-xs text-gray-500">Access your saved addresses, wishlist, and track orders</p>
      </div>

      {/* Main Login Card */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-5">
        
        {errorMsg && (
          <div className="p-3 bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300 rounded-xl text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-12 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {googleClientId && (
          <div className="pt-2 space-y-2">
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
              <span className="flex-shrink mx-3 text-[11px] text-gray-400 uppercase font-semibold">or</span>
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
            </div>
            <div ref={googleBtnRef} className="flex justify-center" />
          </div>
        )}

        <div className="flex items-center justify-between text-xs pt-2">
          <button
            type="button"
            onClick={() => { setForgotMode(!forgotMode); setErrorMsg(''); setResetMsg(''); }}
            className="text-cyan-600 font-semibold hover:underline"
          >
            {forgotMode ? 'Back to Sign In' : 'Forgot Password?'}
          </button>
          <span className="text-gray-500">
            New here?{' '}
            <Link to="/register" className="text-cyan-600 font-bold hover:underline">
              Register
            </Link>
          </span>
        </div>

        {forgotMode && (
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
              Reset Password via Email OTP
            </h3>
            {resetMsg && (
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold">
                {resetMsg}
              </div>
            )}
            {resetStep === 1 ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {submitting ? 'Sending OTP...' : 'Send Reset OTP'}
                </button>
              </form>

        {googleClientId && (
          <div className="pt-2 space-y-2">
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
              <span className="flex-shrink mx-3 text-[11px] text-gray-400 uppercase font-semibold">or</span>
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
            </div>
            <div ref={googleBtnRef} className="flex justify-center" />
          </div>
        )}
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                <input
                  type="text"
                  required
                  maxLength="6"
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-mono text-gray-900 dark:text-gray-100"
                />
                <input
                  type="password"
                  required
                  minLength="6"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {submitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>

        {googleClientId && (
          <div className="pt-2 space-y-2">
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
              <span className="flex-shrink mx-3 text-[11px] text-gray-400 uppercase font-semibold">or</span>
              <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
            </div>
            <div ref={googleBtnRef} className="flex justify-center" />
          </div>
        )}
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
