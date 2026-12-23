import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, clearError } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import AlumniLogo from '../common/AlumniLogo';
import CaptchaField from './CaptchaField';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [captchaId, setCaptchaId] = useState('');
  const [captchaImage, setCaptchaImage] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(true);
  const [captchaError, setCaptchaError] = useState('');
  const [slowNotice, setSlowNotice] = useState(false);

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
    let active = true;
    api.get('/auth/captcha')
      .then((res) => {
        if (!active) return;
        setCaptchaId(res.data?.captchaId || '');
        setCaptchaImage(res.data?.imageDataUrl || '');
      })
      .catch(() => {
        if (!active) return;
        setCaptchaError('Could not load CAPTCHA. Click refresh to retry.');
      })
      .finally(() => {
        if (active) setCaptchaLoading(false);
      });
    return () => { active = false; };
  }, []);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, isLoading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      const role = user?.user?.role;
      navigate(
        role === 'ROLE_SUPER_ADMIN' || role === 'ROLE_ADMIN'
          ? '/admin/dashboard'
          : '/dashboard'
      );
    }
    return () => {
      dispatch(clearError());
    };
  }, [isAuthenticated, user, navigate, dispatch]);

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSlowNotice(false);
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
    if (result.error) {
      loadCaptcha();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <AlumniLogo size={42} />
          </Link>
        </div>
        <h2 style={styles.title}>Sign In to AlumniHub</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.inputGroup}>
            <label htmlFor="login-email" style={styles.label}>Email</label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              required
              placeholder="Enter your email"
            />
          </div>
          <div style={styles.inputGroup}>
            <label htmlFor="login-password" style={styles.label}>Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              style={styles.input}
              required
              placeholder="Enter your password"
            />
          </div>
          <div style={styles.forgotWrap}>
            <Link to="/forgot-password" style={styles.link}>Forgot password?</Link>
          </div>
          <CaptchaField
            id="login-captcha"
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
          <button
            type="submit"
            style={styles.button}
            disabled={isLoading || captchaLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
          {isLoading && slowNotice && (
            <p style={styles.slowNotice}>
              Waking up the server — first request can take 30–60 seconds. Please wait...
            </p>
          )}
        </form>
        <p style={styles.linkText}>
          Don't have an account? <Link to="/register" style={styles.link}>Register</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '20px',
    background: 'linear-gradient(135deg, #f5f7ff 0%, #eef2ff 50%, #faf5ff 100%)',
  },
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
    width: '100%',
    maxWidth: '420px',
  },
  logoWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '18px',
  },
  title: {
    textAlign: 'center',
    marginBottom: '24px',
    color: '#1e293b',
    fontWeight: '800',
    fontSize: '22px',
  },
  inputGroup: { marginBottom: '18px' },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontWeight: '600',
    fontSize: '13px',
    color: '#334155',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  forgotWrap: { textAlign: 'right', marginBottom: '14px', fontSize: '13px' },
  button: {
    width: '100%',
    padding: '13px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  linkText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' },
  slowNotice: {
    textAlign: 'center',
    marginTop: '10px',
    fontSize: '12.5px',
    color: '#4338ca',
    backgroundColor: '#eef2ff',
    border: '1px solid #c7d2fe',
    borderRadius: '8px',
    padding: '8px 10px',
  },
  link: { color: '#4f46e5', textDecoration: 'none', fontWeight: '600' },
};

export default Login;
