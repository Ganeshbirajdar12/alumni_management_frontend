import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmailToken } from '../../store/slices/authSlice';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const dispatch = useDispatch();
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : 'Verification token is missing from the URL.'
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    dispatch(verifyEmailToken(token)).then((result) => {
      if (!active) return;
      if (!result.error) {
        setStatus('success');
        setMessage('Your email has been verified successfully!');
      } else {
        setStatus('error');
        setMessage(result.payload || 'Verification link is invalid or expired.');
      }
    });
    return () => {
      active = false;
    };
  }, [dispatch, token]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>
          {status === 'loading' ? '⏳' : status === 'success' ? '✅' : '❌'}
        </div>
        <h2 style={styles.title}>
          {status === 'loading'
            ? 'Verifying Email'
            : status === 'success'
            ? 'Email Verified'
            : 'Verification Failed'}
        </h2>
        <p style={styles.text}>{message}</p>
        {status !== 'loading' && (
          <Link to="/login" style={styles.button}>
            Go to Sign In
          </Link>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    background: 'linear-gradient(135deg, #f5f7ff 0%, #eef2ff 50%, #faf5ff 100%)',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    background: 'white',
    borderRadius: '20px',
    padding: '40px 32px',
    textAlign: 'center',
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
  },
  icon: { fontSize: '44px', marginBottom: '12px' },
  title: { fontSize: '22px', fontWeight: '800', color: '#1e293b', margin: '0 0 10px 0' },
  text: { fontSize: '14px', color: '#64748b', margin: '0 0 24px 0', lineHeight: '1.6' },
  button: {
    display: 'inline-block',
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    borderRadius: '10px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '14px',
  },
};

export default VerifyEmailPage;
