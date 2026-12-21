import { Link } from 'react-router-dom';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.brand}>
          <span style={styles.logoIcon}>AM</span>
          <span style={styles.logoText}>AlumniHub</span>
        </div>

        <div style={styles.links}>
          <Link to="/dashboard" style={styles.link}>Dashboard</Link>
          <Link to="/events" style={styles.link}>Events</Link>
          <Link to="/directory" style={styles.link}>Directory</Link>
          <Link to="/profile" style={styles.link}>Profile</Link>
        </div>

        <p style={styles.copy}>© {year} AlumniHub. All rights reserved.</p>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    marginTop: 'auto',
    background: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    padding: '20px 24px',
  },
  container: {
    maxWidth: '1280px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    width: '28px',
    height: '28px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    borderRadius: '7px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
  },
  logoText: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#1e293b',
  },
  links: {
    display: 'flex',
    gap: '18px',
    flexWrap: 'wrap',
  },
  link: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#64748b',
    textDecoration: 'none',
  },
  copy: {
    fontSize: '12px',
    color: '#94a3b8',
    margin: 0,
  },
};

export default Footer;
