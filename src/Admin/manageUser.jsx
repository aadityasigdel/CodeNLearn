import { useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import { isBackendConfigured } from '../services/apiConfig';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Container from '../components/ui/Container';
import StatusBanner from '../components/ui/StatusBanner';
import TextField from '../components/ui/TextField';

export default function ManageUser() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 20;
  const [totalUsers, setTotalUsers] = useState(0);
  const isBackendAvailable = isBackendConfigured();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isBackendAvailable) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiRequest(
          `/api/users?search=${encodeURIComponent(searchTerm)}&page=${currentPage}&pageSize=${usersPerPage}`,
          { signal: controller.signal },
        );
        setUsers(data.users);
        setTotalUsers(data.total);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to fetch users');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isBackendAvailable, searchTerm, currentPage]);

  const handleDelete = async (userId) => {
    if (!isBackendAvailable) {
      setStatusMessage({ variant: 'info', text: 'Connect a backend server URL to manage user accounts.' });
      setConfirmDeleteId(null);
      return;
    }

    try {
      await apiRequest(`/api/users/${userId}`, { method: 'DELETE' });
      setUsers((current) => current.filter((user) => user.id !== userId));
      setTotalUsers((total) => Math.max(0, total - 1));
      setConfirmDeleteId(null);
      setStatusMessage({ variant: 'success', text: 'User account disabled.' });
      showToast('User account disabled.', { variant: 'success' });
    } catch (err) {
      setStatusMessage({ variant: 'error', text: err.message || 'Failed to delete user. Please try again.' });
    }
  };

  const totalPages = Math.ceil(totalUsers / usersPerPage);

  return (
    <Container className="max-w-6xl">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <h1 className="font-display text-2xl font-bold md:text-3xl">User Management</h1>
          <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
            <TextField
              id="user-search"
              label="Search users"
              hideLabel
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
            <span className="self-center text-sm text-muted">Users create accounts through Sign Up.</span>
          </div>
        </div>

        {statusMessage && (
          <StatusBanner variant={statusMessage.variant} className="mb-6">
            {statusMessage.text}
          </StatusBanner>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20" role="status" aria-live="polite">
            <span className="h-10 w-10 animate-spin rounded-full border-t-2 border-b-2 border-accent motion-reduce:animate-none" />
            <span className="sr-only">Loading users…</span>
          </div>
        ) : error ? (
          <StatusBanner variant="error" title="Error loading users:">
            {error}
          </StatusBanner>
        ) : (
          <>
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-line">
                  <caption className="sr-only">Registered users, with actions to manage each account</caption>
                  <thead className="bg-sunken">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
                        Username
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
                        Email
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line bg-paper">
                    {users.length > 0 ? (
                      users.map((user) => (
                        <tr key={user.id} className="hover:bg-sunken">
                          <td className="whitespace-nowrap px-6 py-4">
                            <div className="flex items-center">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 font-bold text-accent">
                                {(user?.username?.charAt(0) ?? '?').toUpperCase()}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-ink">{user?.username || 'Unknown'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <div className="text-sm text-ink">{user?.email || '—'}</div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                            {confirmDeleteId === user.id ? (
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => handleDelete(user.id)}
                                >
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-danger hover:bg-danger/10"
                                onClick={() => setConfirmDeleteId(user.id)}
                              >
                                Delete
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="px-6 py-4 text-center text-muted">
                          No users found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Pagination */}
            {totalUsers > usersPerPage && (
              <nav aria-label="User list pages" className="mt-6 flex justify-center">
                <ul className="inline-flex gap-1 rounded-control shadow-raised">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                    <li key={number}>
                      <button
                        type="button"
                        onClick={() => setCurrentPage(number)}
                        aria-current={currentPage === number ? 'page' : undefined}
                        className={`min-h-11 min-w-11 rounded-control border border-line px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          currentPage === number
                            ? 'border-accent bg-accent/10 text-accent'
                            : 'bg-paper text-ink hover:bg-sunken'
                        }`}
                      >
                        {number}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </>
        )}
    </Container>
  );
}
