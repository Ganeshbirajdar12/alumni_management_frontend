import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, register, clearError } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import api from '../../api/axios';
import AlumniLogo from '../common/AlumniLogo';
import CaptchaField from './CaptchaField';

const AuthModal = ({ mode: initialMode, onClose, onSwitchMode }) => {
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [slowNotice, setSlowNotice] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaImage, setCaptchaImage] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    graduationYear: '',
    department: '',
  });

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (!isLoading) return undefined;
    const timer = setTimeout(() => setSlowNotice(true), 3000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    setCaptchaError('');
    try {
      const res = await api.get('/auth/captcha');
      setCaptchaId(res.data?.captchaId || '');
      setCaptchaImage(res.data?.imageDataUrl || '');
      setCaptchaAnswer('');
    } catch {
      setCaptchaId('');
      setCaptchaImage('');
      setCaptchaError('Could not load CAPTCHA. Click refresh to retry.');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode !== 'login') return undefined;
    let active = true;
    api.get('/auth/captcha')
      .then((res) => {
        if (!active) return;
        setCaptchaId(res.data?.captchaId || '');
        setCaptchaImage(res.data?.imageDataUrl || '');
        setCaptchaAnswer('');
        setCaptchaError('');
      })
      .catch(() => {
        if (!active) return;
        setCaptchaError('Could not load CAPTCHA. Click refresh to retry.');
      })
      .finally(() => {
        if (active) setCaptchaLoading(false);
      });
    return () => { active = false; };
  }, [mode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSlowNotice(false);

    if (mode === 'login') {
      if (!captchaId || !captchaAnswer.trim()) {
        setCaptchaError('Please enter the CAPTCHA code.');
        return;
      }
      setCaptchaError('');
      const result = await dispatch(
        login({
          email: formData.email.trim(),
          password: formData.password,
          captchaId,
          captchaAnswer: captchaAnswer.trim(),
        })
      );
      if (!result.error) {
        toast.success('Welcome back!');
        onClose();
        const userRole = result.payload?.user?.role;
        if (userRole === 'ROLE_SUPER_ADMIN' || userRole === 'ROLE_ADMIN') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        loadCaptcha();
      }
    } else {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phoneNumber: formData.phoneNumber.trim(),
      };
      if (formData.graduationYear.trim()) {
        payload.graduationYear = formData.graduationYear.trim();
      }
      if (formData.department.trim()) {
        payload.department = formData.department.trim();
      }

      const result = await dispatch(register(payload));
      if (!result.error) {
        toast.success('Account created! Welcome to AlumniHub 🎓');
        onClose();
        navigate('/dashboard');
      }
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    onSwitchMode(newMode);
    dispatch(clearError());
  };

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="auth-modal-close" onClick={onClose} aria-label="Close modal">✕</button>

        <div className="auth-modal-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <AlumniLogo size={54} showWordmark={false} />
          </div>
          <h2 className="auth-modal-title">
            {mode === 'login' ? 'Welcome Back' : 'Join AlumniHub'}
          </h2>
          <p className="auth-modal-subtitle">
            {mode === 'login'
              ? 'Sign in to your account to continue'
              : 'Create your student account to get started'}
          </p>
        </div>

        <div className="auth-modal-tabs">
          <button
            className={`auth-modal-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            className={`auth-modal-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        <div className="auth-modal-body">
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="auth-form-row">
                  <div className="auth-form-group">
                    <label className="auth-form-label" htmlFor="auth-firstName">First Name</label>
                    <input
                      id="auth-firstName"
                      className="auth-form-input"
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="John"
                      minLength={2}
                      required
                    />
                  </div>
                  <div className="auth-form-group">
                    <label className="auth-form-label" htmlFor="auth-lastName">Last Name</label>
                    <input
                      id="auth-lastName"
                      className="auth-form-input"
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Doe"
                      minLength={2}
                      required
                    />
                  </div>
                </div>

                <div className="auth-form-group">
                  <label className="auth-form-label" htmlFor="auth-phoneNumber">Phone Number</label>
                  <input
                    id="auth-phoneNumber"
                    className="auth-form-input"
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="+919876543210"
                    pattern="^\+?[1-9]\d{1,14}$"
                    required
                  />
                </div>

                <div className="auth-form-row">
                  <div className="auth-form-group">
                    <label className="auth-form-label" htmlFor="auth-graduationYear">Graduation Year (optional)</label>
                    <input
                      id="auth-graduationYear"
                      className="auth-form-input"
                      type="text"
                      name="graduationYear"
                      value={formData.graduationYear}
                      onChange={handleChange}
                      placeholder="2025"
                      pattern="\d{4}"
                      maxLength={4}
                    />
                  </div>
                  <div className="auth-form-group">
                    <label className="auth-form-label" htmlFor="auth-department">Department (optional)</label>
                    <input
                      id="auth-department"
                      className="auth-form-input"
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="Computer Science"
                    />
                  </div>
                </div>

                <div style={{
                  padding: '12px 14px',
                  background: '#eef2ff',
                  border: '1px solid #c7d2fe',
                  borderRadius: '10px',
                  fontSize: '13px',
                  color: '#4338ca',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}>
                  <span style={{ fontSize: '16px' }}>ℹ️</span>
                  <div>
                    <strong>Student Account</strong><br />
                    You'll be registered as a <strong>Student</strong>. Once you graduate,
                    request promotion from your dashboard to unlock Alumni features.
                  </div>
                </div>
              </>
            )}

            <div className="auth-form-group">
              <label className="auth-form-label" htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                className="auth-form-input"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="auth-form-group">
              <label className="auth-form-label" htmlFor="auth-password">Password</label>
              <div className="auth-password-wrap">
                <input
                  id="auth-password"
                  className="auth-form-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={mode === 'register' ? 'Min 8 chars, upper, lower, number, symbol' : 'Enter your password'}
                  minLength={mode === 'register' ? 8 : undefined}
                  required
                />
                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
              {mode === 'register' && (
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                  Use 8+ chars with uppercase, lowercase, a digit, and a symbol (@#$%^&+=!*).
                </span>
              )}
            </div>

            {mode === 'login' && (
              <>
                <div style={{ textAlign: 'right', marginTop: '-8px' }}>
                  <Link
                    to="/forgot-password"
                    onClick={onClose}
                    style={{ fontSize: '13px', color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <CaptchaField
                  id="auth-modal-captcha"
                  imageDataUrl={captchaImage}
                  value={captchaAnswer}
                  onChange={(val) => {
                    setCaptchaAnswer(val);
                    if (captchaError) setCaptchaError('');
                  }}
                  onRefresh={loadCaptcha}
                  isLoading={captchaLoading}
                  error={captchaError}
                />
              </>
            )}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isLoading || (mode === 'login' && captchaLoading)}
            >
              {isLoading
                ? (mode === 'login' ? 'Signing in...' : 'Creating account...')
                : (mode === 'login' ? 'Sign In' : 'Create Student Account')}
            </button>

            {isLoading && slowNotice && (
              <p style={{
                margin: 0,
                textAlign: 'center',
                fontSize: '12.5px',
                color: '#4338ca',
                background: '#eef2ff',
                border: '1px solid #c7d2fe',
                borderRadius: '8px',
                padding: '8px 10px',
              }}>
                Waking up the server — first request can take 30–60 seconds. Please wait...
              </p>
            )}

            <div className="auth-form-footer">
              {mode === 'login' ? (
                <>Don't have an account? <button type="button" onClick={() => switchMode('register')}>Sign up</button></>
              ) : (
                <>Already have an account? <button type="button" onClick={() => switchMode('login')}>Sign in</button></>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
