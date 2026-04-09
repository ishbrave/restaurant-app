import { useEffect, useMemo, useState } from 'react';
import { adminService } from '../services/api';

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await adminService.getUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
      setMessage('Failed to load accounts.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    setSavingId(userId);
    setMessage('');

    try {
      const response = await adminService.updateUserRole(userId, role);
      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user._id === userId ? { ...user, role: response.data.user.role } : user
        )
      );
      setMessage('Account role updated successfully.');
    } catch (error) {
      console.error('Error updating user role:', error);
      setMessage(error.response?.data?.message || 'Failed to update account role.');
    } finally {
      setSavingId(null);
    }
  };

  const visibleUsers = useMemo(() => {
    if (filter === 'all') return users;
    return users.filter((user) => user.role === filter);
  }, [filter, users]);

  const counts = useMemo(() => ({
    all: users.length,
    customer: users.filter((user) => user.role === 'customer').length,
    employee: users.filter((user) => user.role === 'employee').length,
    admin: users.filter((user) => user.role === 'admin').length,
  }), [users]);

  if (loading) {
    return <div className="text-center py-12">Loading accounts...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Account Access Management</h1>
          <p className="text-gray-600 mt-2">
            Assign customer or employee access. Employees can see operational customer and order details that customers cannot.
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-orange-500 text-white' : 'bg-white border'}`}
          >
            All ({counts.all})
          </button>
          <button
            onClick={() => setFilter('customer')}
            className={`px-4 py-2 rounded-lg ${filter === 'customer' ? 'bg-orange-500 text-white' : 'bg-white border'}`}
          >
            Customers ({counts.customer})
          </button>
          <button
            onClick={() => setFilter('employee')}
            className={`px-4 py-2 rounded-lg ${filter === 'employee' ? 'bg-orange-500 text-white' : 'bg-white border'}`}
          >
            Employees ({counts.employee})
          </button>
          <button
            onClick={() => setFilter('admin')}
            className={`px-4 py-2 rounded-lg ${filter === 'admin' ? 'bg-orange-500 text-white' : 'bg-white border'}`}
          >
            Admins ({counts.admin})
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-6 p-4 rounded-lg border border-orange-200 bg-orange-50 text-orange-700">
          {message}
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b bg-gray-50 text-sm font-semibold text-gray-600">
          <div className="col-span-3">User</div>
          <div className="col-span-3">Email</div>
          <div className="col-span-2">Current Role</div>
          <div className="col-span-2">Access Level</div>
          <div className="col-span-2">Created</div>
        </div>

        {visibleUsers.map((user) => (
          <div key={user._id} className="grid grid-cols-12 gap-4 px-6 py-4 border-b last:border-b-0 items-center">
            <div className="col-span-3">
              <p className="font-semibold text-gray-900">{user.username}</p>
              <p className="text-xs text-gray-500">{user._id}</p>
            </div>
            <div className="col-span-3 text-sm text-gray-700">{user.email}</div>
            <div className="col-span-2">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                user.role === 'admin'
                  ? 'bg-purple-100 text-purple-700'
                  : user.role === 'employee'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-green-100 text-green-700'
              }`}>
                {user.role}
              </span>
            </div>
            <div className="col-span-2">
              {user.role === 'admin' ? (
                <p className="text-sm text-gray-500">Protected admin account</p>
              ) : (
                <select
                  value={user.role}
                  disabled={savingId === user._id}
                  onChange={(event) => handleRoleChange(user._id, event.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="customer">Customer</option>
                  <option value="employee">Employee</option>
                </select>
              )}
            </div>
            <div className="col-span-2 text-sm text-gray-600">
              {new Date(user.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}

        {visibleUsers.length === 0 && (
          <div className="px-6 py-10 text-center text-gray-500">
            No accounts match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
