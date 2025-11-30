import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [err,setErr] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', { name, email, password });
      alert('Signup successful! Please login.');
      nav('/login');
    } catch (err) {
      setErr(err.response?.data?.message || 'Signup failed');
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Signup</h2>
      {err && <div className="text-red-600 mb-2">{err}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input required value={name} onChange={e=>setName(e.target.value)} className="w-full border px-3 py-2" placeholder="Name" />
        <input required value={email} onChange={e=>setEmail(e.target.value)} className="w-full border px-3 py-2" placeholder="Email" />
        <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border px-3 py-2" placeholder="Password" />
        <div className="flex justify-end">
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Signup</button>
        </div>
      </form>
    </div>
  );
}
