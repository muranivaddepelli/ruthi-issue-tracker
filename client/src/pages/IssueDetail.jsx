import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';

export default function IssueDetail({ user }) {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [comment, setComment] = useState('');

  const fetchIssue = useCallback(async () => {
    try {
      const res = await API.get(`/issues/${id}`);
      setIssue(res.data);
    } catch (err) {
      console.error('Failed to fetch issue:', err);
    }
  }, [id]);

  useEffect(() => { fetchIssue(); }, [fetchIssue]);

  const submitComment = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/comments/${id}`, { text: comment });
      setComment('');
      fetchIssue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to comment');
    }
  };

  const changeStatus = async (status) => {
    try {
      await API.patch(`/issues/${id}/status`, { status });
      fetchIssue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  const assign = async () => {
    const assigneeId = prompt('Enter User ID to assign issue:');
    if (!assigneeId) return;
    try {
      await API.patch(`/issues/${id}/assign`, { assigneeId });
      fetchIssue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  if (!issue) return <div className="text-center p-5">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-xl font-bold">{issue.title}</h2>
        <div className="text-sm text-gray-500">
          {issue.priority} • {issue.status}
        </div>
        <p className="mt-3">{issue.description}</p>

        <div className="mt-3 flex gap-2">
          {(user?.role === 'Developer' || user?.role === 'Admin') && (
            <>
              <button onClick={() => changeStatus('In-Progress')} className="px-2 py-1 border rounded">Set In-Progress</button>
              <button onClick={() => changeStatus('Resolved')} className="px-2 py-1 border rounded">Set Resolved</button>
            </>
          )}
          {user?.role === 'Admin' && <button onClick={assign} className="px-2 py-1 border rounded">Assign</button>}
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-bold mb-2">Comments</h3>
        <form onSubmit={submitComment} className="space-y-2">
          <textarea value={comment} onChange={(e)=>setComment(e.target.value)} className="w-full border px-3 py-2 rounded"></textarea>
          <div className="text-right">
            <button className="px-3 py-1 bg-blue-600 text-white rounded">Post</button>
          </div>
        </form>

        <div className="mt-4 space-y-3">
          {issue.comments?.map((c) => (
            <div key={c._id} className="border p-3 rounded">
              <div className="text-sm font-semibold">{c.author?.name}</div>
              <div className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</div>
              <div className="mt-2">{c.text}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-bold mb-2">Audit Trail</h3>
        <ul className="space-y-1">
          {issue.audit?.map((a) => (
            <li key={a._id} className="text-sm text-gray-600">
              {a.action} by {a.by?.name || a.by} at {new Date(a.createdAt).toLocaleString()}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
