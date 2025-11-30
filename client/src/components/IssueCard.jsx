import React from 'react';
import { Link } from 'react-router-dom';

export default function IssueCard({ issue }) {
  const badge = {
    High: "bg-red-100 text-red-600",
    Medium: "bg-yellow-100 text-yellow-600",
    Low: "bg-green-100 text-green-600",
    Open: "bg-indigo-100 text-indigo-600",
    "In-Progress": "bg-purple-100 text-purple-600",
    Resolved: "bg-emerald-100 text-emerald-600"
  };

  return (
    <Link to={`/issues/${issue._id}`} className="block">
      <div className="p-5 bg-white rounded-xl shadow hover:shadow-lg hover:-translate-y-1 transition">
        <div className="flex justify-between">
          <div className="font-bold text-lg">{issue.title}</div>
          <span className={`px-3 py-1 rounded-full text-xs ${badge[issue.status]}`}>{issue.status}</span>
        </div>
        <p className="text-sm mt-2 line-clamp-2">{issue.description}</p>

        <div className="flex justify-between mt-4 text-xs opacity-70">
          <span>{issue.priority}</span>
          <span>{issue.assignee?.name || "Unassigned"}</span>
        </div>
      </div>
    </Link>
  );
}
