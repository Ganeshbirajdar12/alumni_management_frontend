import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';
import { FiClock, FiLogOut } from 'react-icons/fi';
import {
  logout,
  resetState,
  clearSessionStorage,
  SESSION_ACTIVITY_KEY,
  SESSION_START_KEY,
} from '../../store/slices/authSlice';
import { resetChat } from '../../store/slices/chatSlice';

const parsePositiveNumber = (raw, fallback) => {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

// Defaults: 30 min idle timeout (2 min warning), 24 hr max session duration
const IDLE_TIMEOUT_MS =
  parsePositiveNumber(import.meta.env.VITE_SESSION_IDLE_MINUTES, 30) * 60 * 1000;
const WARNING_WINDOW_MS = Math.min(2 * 60 * 1000, Math.floor(IDLE_TIMEOUT_MS / 3));
const MAX_SESSION_MS =
  parsePositiveNumber(import.meta.env.VITE_SESSION_MAX_HOURS, 24) * 60 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 5000;
const CHECK_INTERVAL_MS = 1000;

const getTokenExpiryMs = (token) => {
  if (!token) return 0;
  try {
    const decoded = jwtDecode(token);
    return decoded?.exp ? decoded.exp * 1000 : 0;
  } catch {
    return 0;
  }
};

const formatRemaining = (ms) => {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const SessionTimeoutManager = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [warningRemainingMs, setWarningRemainingMs] = useState(null);
  const expiringRef = useRef(false);
  const lastWriteRef = useRef(0);

  const touchActivity = useCallback((force = false) => {
    const now = Date.now();
    if (!force && now - lastWriteRef.current < ACTIVITY_THROTTLE_MS) {
      return;
    }
    lastWriteRef.current = now;
    localStorage.setItem(SESSION_ACTIVITY_KEY, String(now));
  }, []);

  const expireSession = useCallback(
    async (reasonMessage) => {
      if (expiringRef.current) return;
      expiringRef.current = true;
      setWarningRemainingMs(null);
      try {
        await dispatch(logout());
      } catch {
        clearSessionStorage();
        dispatch(resetState());
      }
      dispatch(resetChat());
      toast.error(reasonMessage, { id: 'session-expired' });
      navigate('/login', { replace: true });
      expiringRef.current = false;
    },
    [dispatch, navigate]
  );

  const handleStaySignedIn = () => {
    touchActivity(true);
    setWarningRemainingMs(null);
  };

  const handleLogoutNow = () => {
    expireSession('You have been logged out.');
  };

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    const now = Date.now();
    if (!localStorage.getItem(SESSION_START_KEY)) {
      localStorage.setItem(SESSION_START_KEY, String(now));
    }
    if (!localStorage.getItem(SESSION_ACTIVITY_KEY)) {
      localStorage.setItem(SESSION_ACTIVITY_KEY, String(now));
    }

    const refreshExpMs = getTokenExpiryMs(user?.refreshToken);

    const evaluateSession = () => {
      const current = Date.now();

      // 1. Refresh token itself expired
      if (refreshExpMs > 0 && current >= refreshExpMs) {
        expireSession('Your session has expired. Please sign in again.');
        return;
      }

      // 2. Hard maximum session duration exceeded
      const startedAt = Number(localStorage.getItem(SESSION_START_KEY)) || current;
      if (current - startedAt >= MAX_SESSION_MS) {
        expireSession('Your session reached the maximum duration. Please sign in again.');
        return;
      }

      // 3. Inactivity / idle timeout check
      const lastActivity = Number(localStorage.getItem(SESSION_ACTIVITY_KEY)) || current;
      const idleElapsed = current - lastActivity;
      const remainingMs = IDLE_TIMEOUT_MS - idleElapsed;

      if (remainingMs <= 0) {
        expireSession('Session expired due to inactivity. Please sign in again.');
        return;
      }

      if (remainingMs <= WARNING_WINDOW_MS) {
        setWarningRemainingMs(remainingMs);
      } else {
        setWarningRemainingMs(null);
      }
    };

    const onActivity = () => touchActivity(false);
    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach((evt) => window.addEventListener(evt, onActivity, { passive: true }));

    const onStorage = (event) => {
      // Cross-tab logout or expiry sync
      if (event.key === 'user' && !event.newValue) {
        dispatch(resetState());
        dispatch(resetChat());
        setWarningRemainingMs(null);
        navigate('/login', { replace: true });
      }
      if (event.key === SESSION_ACTIVITY_KEY && event.newValue) {
        evaluateSession();
      }
    };
    window.addEventListener('storage', onStorage);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        evaluateSession();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    evaluateSession();
    const intervalId = setInterval(evaluateSession, CHECK_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
      activityEvents.forEach((evt) => window.removeEventListener(evt, onActivity));
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isAuthenticated, user?.refreshToken, touchActivity, expireSession, dispatch, navigate]);

  if (!isAuthenticated || warningRemainingMs === null) {
    return null;
  }

  return (
    <div className="session-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="session-timeout-title">
      <div className="session-modal">
        <div className="session-modal-icon">
          <FiClock size={24} />
        </div>
        <h3 id="session-timeout-title" className="session-modal-title">
          Session Expiring Soon
        </h3>
        <p className="session-modal-desc">
          You&apos;ve been inactive for a while. For your security, you will be automatically
          signed out in <strong>{formatRemaining(warningRemainingMs)}</strong>.
        </p>
        <div className="session-modal-actions">
          <button
            type="button"
            className="session-btn-secondary"
            onClick={handleLogoutNow}
          >
            <FiLogOut size={15} />
            Log Out
          </button>
          <button
            type="button"
            className="session-btn-primary"
            onClick={handleStaySignedIn}
          >
            Stay Signed In
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionTimeoutManager;
