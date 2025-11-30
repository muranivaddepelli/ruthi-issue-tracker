import React, { useEffect, useState } from 'react';
import API from '../services/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState('');

  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/users');
      setUsers(data);
    } catch (err) {
      setErr(err.response?.data?.message || 'Failed to fetch users');
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const changeRole = async (userId, role) => {
    try {
      await API.patch(`/users/${userId}/role`, { role });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to change role');
    }
  };

return (
  <div className="space-y-5">
    <h2 className="text-2xl font-bold">User Management</h2>

    <div className="bg-white p-5 rounded-xl shadow">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="p-2">Name</th>
            <th className="p-2">Email</th>
            <th className="p-2">Role</th>
            <th className="p-2 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id} className="border-b hover:bg-slate-50 transition">
              <td className="p-2">{u.name}</td>
              <td className="p-2">{u.email}</td>
              <td className="p-2">
                <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-medium">
                  {u.role}
                </span>
              </td>
              <td className="p-2 text-right">
                <select
                  className="border rounded px-2 py-1"
                  value={u.role}
                  onChange={e => changeRole(u._id, e.target.value)}
                >
                  <option>Admin</option>
                  <option>Developer</option>
                  <option>User</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
}
