import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminUsers,
  deactivateUser,
  activateUser,
  clearError,
} from '../../store/slices/adminSlice';
import BackButton from '../../components/common/BackButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatRole } from '../../utils/formatters';
import toast from 'react-hot-toast';

const ManageUsersPage = () => {
  const dispatch = useDispatch();
  const { users, usersPagination, isLoading, error } = useSelector((state) => state.admin);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    dispatch(fetchAdminUsers({ page, size: 20, search, role: roleFilter }));
  }, [dispatch, page, search, roleFilter]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setSearch(searchInput.trim());
  };

  const handleToggleActive = async (u) => {
    if (u.isActive) {
      if (!window.confirm(`Deactivate ${u.fullName}?`)) return;
      const res = await dispatch(deactivateUser(u.id));
      if (!res.error) toast.success('User deactivated');
    } else {
      const res = await dispatch(activateUser(u.id));
      if (!res.error) toast.success('User activated');
    }
  };

  return (
    <div style={styles.container}>
      <BackButton to="/admin/dashboard" label="Back to Admin Dashboard" />

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manage Users</h1>
          <p style={styles.subtitle}>
            View, search, activate, or deactivate student and alumni accounts ({usersPagination.totalElements} total)
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} style={styles.toolbar}>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name, email, or department..."
          style={styles.searchInput}
        />
        <select
          value={roleFilter}
          onChange={(e) => {
            setPage(0);
            setRoleFilter(e.target.value);
          }}
          style={styles.select}
        >
          <option value="">All Roles</option>
          <option value="ROLE_STUDENT">Students</option>
          <option value="ROLE_ALUMNI">Alumni</option>
          <option value="ROLE_FACULTY">Faculty</option>
        </select>
        <button type="submit" style={styles.searchBtn}>Search</button>
      </form>

      {isLoading ? (
        <LoadingSpinner message="Loading users..." />
      ) : users.length === 0 ? (
        <div style={styles.empty}>
          <p>No matching users found.</p>
        </div>
      ) : (
        <>
          <div style={styles.tableCard}>
            <div style={styles.tableScroll}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Role</th>
                    <th style={styles.th}>Department</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.nameCell}>
                          <div style={styles.avatar}>
                            {u.firstName?.[0]}{u.lastName?.[0]}
                          </div>
                          <span>{u.fullName}</span>
                        </div>
                      </td>
                      <td style={styles.td}>{u.email}</td>
                      <td style={styles.td}>
                        <span style={styles.roleBadge}>{formatRole(u.role)}</span>
                      </td>
                      <td style={styles.td}>{u.department || '—'}</td>
                      <td style={styles.td}>
                        <span style={u.isActive ? styles.activeBadge : styles.inactiveBadge}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button
                          style={u.isActive ? styles.deactivateBtn : styles.activateBtn}
                          onClick={() => handleToggleActive(u)}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {usersPagination.totalPages > 1 && (
            <div style={styles.pagination}>
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                style={{ ...styles.pageBtn, ...(page === 0 ? styles.pageBtnDisabled : {}) }}
              >
                ← Previous
              </button>
              <span style={styles.pageInfo}>
                Page {usersPagination.page + 1} of {usersPagination.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= usersPagination.totalPages - 1}
                style={{
                  ...styles.pageBtn,
                  ...(page >= usersPagination.totalPages - 1 ? styles.pageBtnDisabled : {}),
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '1140px', margin: '32px auto', padding: '0 24px' },
  header: { marginBottom: '20px' },
  title: { fontSize: '26px', fontWeight: '800', color: '#1e293b', margin: '0 0 4px 0' },
  subtitle: { fontSize: '14px', color: '#64748b', margin: 0 },
  toolbar: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
  searchInput: {
    flex: 1,
    minWidth: '220px',
    padding: '11px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: 'inherit',
  },
  select: {
    padding: '11px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    background: 'white',
    fontFamily: 'inherit',
  },
  searchBtn: {
    padding: '11px 22px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '700',
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  tableCard: {
    background: 'white',
    borderRadius: '14px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    border: '1px solid #f1f5f9',
    overflow: 'hidden',
  },
  tableScroll: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '720px' },
  th: {
    padding: '14px 16px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    background: '#f8fafc',
    borderBottom: '1px solid #f1f5f9',
  },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#1e293b' },
  nameCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
    flexShrink: 0,
  },
  roleBadge: {
    fontSize: '11px',
    padding: '4px 8px',
    background: '#eef2ff',
    color: '#4f46e5',
    borderRadius: '6px',
    fontWeight: '700',
  },
  activeBadge: {
    fontSize: '11px',
    padding: '4px 8px',
    background: '#dcfce7',
    color: '#166534',
    borderRadius: '6px',
    fontWeight: '700',
  },
  inactiveBadge: {
    fontSize: '11px',
    padding: '4px 8px',
    background: '#fee2e2',
    color: '#991b1b',
    borderRadius: '6px',
    fontWeight: '700',
  },
  deactivateBtn: {
    padding: '7px 14px',
    background: 'white',
    color: '#ef4444',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  activateBtn: {
    padding: '7px 14px',
    background: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'white',
    borderRadius: '14px',
    color: '#64748b',
  },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' },
  pageBtn: {
    padding: '9px 18px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  pageBtnDisabled: { background: '#cbd5e1', cursor: 'not-allowed' },
  pageInfo: { fontSize: '14px', color: '#64748b' },
};

export default ManageUsersPage;
