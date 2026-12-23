import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import { formatRole } from '../../utils/formatters';
import AlumniLogo from '../common/AlumniLogo';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const dropdownRef = useRef(null);

  const role = user?.user?.role;
  const isAdmin = role === 'ROLE_ADMIN' || role === 'ROLE_SUPER_ADMIN';
  const isSuperAdmin = role === 'ROLE_SUPER_ADMIN';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenus = () => {
    setShowMobileMenu(false);
    setShowDropdown(false);
  };

  const handleLogout = () => {
    closeMenus();
    dispatch(logout());
    navigate('/');
  };

  const initials = user?.user
    ? `${user.user.firstName?.[0] || ''}${user.user.lastName?.[0] || ''}`.toUpperCase()
    : '?';

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to={isAuthenticated ? dashboardPath : '/'} style={styles.logo} onClick={closeMenus}>
          <AlumniLogo size={34} />
        </Link>

        {isAuthenticated && (
          <div className="app-nav-links" style={styles.links}>
            {isAdmin ? (
              <>
                <NavLink to="/admin/dashboard" isActive={isActive('/admin/dashboard')}>Dashboard</NavLink>
                <NavLink to="/admin/promotions" isActive={isActive('/admin/promotions')}>Promotions</NavLink>
                <NavLink to="/admin/users" isActive={isActive('/admin/users')}>Users</NavLink>
                <NavLink to="/events" isActive={isActive('/events')}>Events</NavLink>
                <NavLink to="/directory" isActive={isActive('/directory')}>Directory</NavLink>
                {isSuperAdmin && (
                  <>
                    <NavLink to="/admin/team" isActive={isActive('/admin/team')}>Admins</NavLink>
                    <NavLink to="/admin/audit-logs" isActive={isActive('/admin/audit-logs')}>Audit Logs</NavLink>
                  </>
                )}
              </>
            ) : (
              <>
                <NavLink to="/dashboard" isActive={isActive('/dashboard')}>Dashboard</NavLink>
                <NavLink to="/events" isActive={isActive('/events')}>Events</NavLink>
                <NavLink to="/my-events" isActive={isActive('/my-events')}>My Events</NavLink>
                <NavLink to="/directory" isActive={isActive('/directory')}>Directory</NavLink>
              </>
            )}
          </div>
        )}

        <div style={styles.right}>
          {isAuthenticated ? (
            <>
              <button
                className="app-mobile-toggle"
                style={styles.mobileToggle}
                onClick={() => setShowMobileMenu((v) => !v)}
                aria-label="Toggle navigation menu"
                aria-expanded={showMobileMenu}
              >
                {showMobileMenu ? '✕' : '☰'}
              </button>

              <div style={styles.avatarWrapper} ref={dropdownRef}>
                <button
                  style={styles.avatarBtn}
                  onClick={() => setShowDropdown((v) => !v)}
                  aria-label="User menu"
                >
                  <span style={styles.avatar}>{initials}</span>
                  <span style={styles.caret}>▾</span>
                </button>

                {showDropdown && (
                  <div style={styles.dropdown}>
                    <div style={styles.dropdownHeader}>
                      <div style={styles.dropdownName}>
                        {user?.user?.firstName} {user?.user?.lastName}
                      </div>
                      <div style={styles.dropdownEmail}>{user?.user?.email}</div>
                      <div style={styles.roleBadge}>{formatRole(role)}</div>
                    </div>

                    <div style={styles.dropdownDivider} />

                    <DropdownItem
                      icon="👤"
                      label="View Profile"
                      onClick={() => {
                        closeMenus();
                        navigate('/profile');
                      }}
                    />
                    <DropdownItem
                      icon="✏️"
                      label="Edit Profile"
                      onClick={() => {
                        closeMenus();
                        navigate('/profile?edit=true');
                      }}
                    />
                    <DropdownItem
                      icon="📅"
                      label="My Events"
                      onClick={() => {
                        closeMenus();
                        navigate('/my-events');
                      }}
                    />
                    <DropdownItem
                      icon="🔍"
                      label="Directory"
                      onClick={() => {
                        closeMenus();
                        navigate('/directory');
                      }}
                    />

                    <div style={styles.dropdownDivider} />

                    <DropdownItem
                      icon="🚪"
                      label="Logout"
                      onClick={handleLogout}
                      danger
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Login</Link>
              <Link to="/register" style={styles.link}>Register</Link>
            </>
          )}
        </div>
      </div>

      {isAuthenticated && showMobileMenu && (
        <div className="app-mobile-menu" style={styles.mobileMenu}>
          {isAdmin ? (
            <>
              <MobileLink to="/admin/dashboard" onClick={closeMenus}>Dashboard</MobileLink>
              <MobileLink to="/admin/promotions" onClick={closeMenus}>Promotions</MobileLink>
              <MobileLink to="/admin/users" onClick={closeMenus}>Users</MobileLink>
              <MobileLink to="/events" onClick={closeMenus}>Events</MobileLink>
              <MobileLink to="/directory" onClick={closeMenus}>Directory</MobileLink>
              {isSuperAdmin && (
                <>
                  <MobileLink to="/admin/team" onClick={closeMenus}>Admins</MobileLink>
                  <MobileLink to="/admin/audit-logs" onClick={closeMenus}>Audit Logs</MobileLink>
                </>
              )}
              <MobileLink to="/profile" onClick={closeMenus}>Profile</MobileLink>
            </>
          ) : (
            <>
              <MobileLink to="/dashboard" onClick={closeMenus}>Dashboard</MobileLink>
              <MobileLink to="/events" onClick={closeMenus}>Events</MobileLink>
              <MobileLink to="/my-events" onClick={closeMenus}>My Events</MobileLink>
              <MobileLink to="/directory" onClick={closeMenus}>Directory</MobileLink>
              <MobileLink to="/profile" onClick={closeMenus}>Profile</MobileLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, children, isActive }) => (
  <Link to={to} style={{ ...styles.link, ...(isActive ? styles.linkActive : {}) }}>
    {children}
  </Link>
);

const MobileLink = ({ to, children, onClick }) => (
  <Link to={to} style={styles.mobileLink} onClick={onClick}>
    {children}
  </Link>
);

const DropdownItem = ({ icon, label, onClick, danger }) => (
  <button
    style={{ ...styles.dropdownItem, ...(danger ? styles.dropdownItemDanger : {}) }}
    onClick={onClick}
  >
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);

const styles = {
  nav: {
    background: 'white',
    borderBottom: '1px solid #e2e8f0',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '12px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '20px',
    fontWeight: '800',
    color: '#1e293b',
    textDecoration: 'none',
    flexShrink: 0,
  },
  logoIcon: {
    width: '34px',
    height: '34px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '700',
  },
  links: {
    gap: '4px',
    alignItems: 'center',
    flex: 1,
    marginLeft: '32px',
    flexWrap: 'wrap',
  },
  link: {
    color: '#475569',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
    padding: '8px 14px',
    borderRadius: '8px',
    transition: 'all 0.15s',
  },
  linkActive: {
    color: '#4f46e5',
    background: '#eef2ff',
  },
  right: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    flexShrink: 0,
  },
  avatarWrapper: { position: 'relative' },
  avatarBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '24px',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '700',
  },
  caret: { fontSize: '11px', color: '#64748b' },
  dropdown: {
    position: 'absolute',
    top: '48px',
    right: 0,
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    border: '1px solid #f1f5f9',
    minWidth: '260px',
    padding: '8px',
    zIndex: 1001,
  },
  dropdownHeader: { padding: '12px 14px' },
  dropdownName: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: '2px',
  },
  dropdownEmail: { fontSize: '12px', color: '#94a3b8', marginBottom: '8px' },
  roleBadge: {
    display: 'inline-block',
    fontSize: '10px',
    padding: '3px 8px',
    background: '#eef2ff',
    color: '#4f46e5',
    borderRadius: '4px',
    fontWeight: '700',
    letterSpacing: '0.5px',
  },
  dropdownDivider: {
    height: '1px',
    background: '#f1f5f9',
    margin: '4px 0',
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '10px 14px',
    background: 'transparent',
    border: 'none',
    textAlign: 'left',
    fontSize: '14px',
    color: '#475569',
    cursor: 'pointer',
    borderRadius: '8px',
    fontWeight: '500',
    fontFamily: 'inherit',
  },
  dropdownItemDanger: { color: '#ef4444' },
  mobileToggle: {
    background: 'transparent',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#475569',
    padding: '4px 10px',
  },
  mobileMenu: {
    padding: '12px 24px',
    background: 'white',
    borderTop: '1px solid #f1f5f9',
    flexDirection: 'column',
    gap: '4px',
  },
  mobileLink: {
    padding: '12px 14px',
    color: '#475569',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: '600',
    borderRadius: '8px',
  },
};

export default Navbar;
