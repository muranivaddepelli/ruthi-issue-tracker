import React, { useState } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import IssueDetail from './pages/IssueDetail';
import AdminUsers from './pages/AdminUsers';

function App() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  const handleLogin = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    window.location.href = '/';
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-md">
  <div className="container py-4 flex justify-between items-center text-white">
    <Link to="/" className="font-bold text-xl tracking-wide hover:opacity-90 transition">
      Ruthi Tracker 💠
    </Link>

    {user ? (
      <div className="flex items-center gap-5">
        <a href='/' className="text-sm bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
          {user.name} <span className="opacity-80">({user.role})</span>
        </a>
        {user.role === "Admin" && (
          <Link to="/users" className="text-sm hover:underline">
            Manage Users
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="px-4 py-1 rounded-full bg-white text-indigo-700 font-semibold hover:bg-slate-200 transition"
        >
          Logout
        </button>
      </div>
    ) : (
      <div className="flex gap-3">
        <Link className="hover:underline" to="/login">Login</Link>
        <Link className="hover:underline" to="/signup">Signup</Link>
      </div>
    )}
  </div>
</nav>


      <main className="container py-8">
        <Routes>
          <Route path="/" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/issues/:id" element={user ? <IssueDetail user={user} /> : <Navigate to="/login" />} />
          <Route path="/admin/users" element={user?.role === 'Admin' ? <AdminUsers user={user} /> : <Navigate to="/" />} />
          <Route
  path="/users"
  element={user && user.role === "Admin" ? <AdminUsers /> : <Navigate to="/" />}
/>

        </Routes>
      </main>
    </div>
  );
}

export default App;
