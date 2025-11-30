import React, { useState, useEffect } from 'react';
import API from '../services/api';

export default function IssueForm({ onCreated }) {
  const [title, setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [priority,setPriority] = useState('Medium');
  const [err,setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/issues', { title, description, priority });
      setTitle(''); setDescription('');
      onCreated && onCreated(data);
    } catch (err) {
      setErr(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <form onSubmit={submit} className="bg-white p-4 rounded shadow space-y-2">
      {err && <div className="text-red-600">{err}</div>}
      <input value={title} onChange={e=>setTitle(e.target.value)} className="w-full border px-3 py-2" placeholder="Title" required />
      <textarea value={description} onChange={e=>setDescription(e.target.value)} className="w-full border px-3 py-2" placeholder="Description" />
      <select value={priority} onChange={e=>setPriority(e.target.value)} className="border px-3 py-2">
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
      <div className="text-right">
        <button className="px-4 py-2 bg-blue-600 text-white rounded">Create Issue</button>
      </div>
    </form>
  );
}
