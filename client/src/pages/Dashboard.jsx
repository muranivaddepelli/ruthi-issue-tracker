import React, { useEffect, useState } from "react";
import API from "../services/api";
import IssueForm from "../components/IssueForm";
import { useNavigate } from "react-router-dom";

export default function Dashboard({ user }) {
  const nav = useNavigate();
  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [showNew, setShowNew] = useState(false); // ← modal state
  const limit = 4;

  const fetchIssues = async () => {
    try {
      const { data } = await API.get("/issues");
      setIssues(data);
    } catch (err) {
      console.log("Failed:", err);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const highlight = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, "<mark class='bg-yellow-200'>$1</mark>");
  };

  const filtered = issues
    .filter((i) => (statusFilter ? i.status === statusFilter : true))
    .filter((i) => (priorityFilter ? i.priority === priorityFilter : true))
    .filter(
      (i) =>
        i.title.toLowerCase().includes(search.toLowerCase()) ||
        i.description.toLowerCase().includes(search.toLowerCase())
    );

  const totalPages = Math.ceil(filtered.length / limit);
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const clearFilters = () => {
    setStatusFilter("");
    setPriorityFilter("");
    setSearch("");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-xl shadow">
        <input
          type="text"
          placeholder="Search issues..."
          className="border px-4 py-2 rounded w-60"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="border px-4 py-2 rounded"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>

        <select
          className="border px-4 py-2 rounded"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="">All Priority</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <button onClick={clearFilters} className="px-4 py-2 border rounded text-sm">
          Clear Filters
        </button>

        <button
          onClick={() => setShowNew(true)}   // 👈 open modal instead of navigation
          className="ml-auto bg-purple-600 text-white px-4 py-2 rounded-lg"
        >
          + New Issue
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-xl shadow border-t-4 border-blue-500">
          <h2 className="text-2xl font-bold">{issues.length}</h2>
          <p className="text-gray-500 text-sm">Total Issues</p>
        </div>
        <div className="p-5 bg-white rounded-xl shadow border-t-4 border-green-500">
          <h2 className="text-2xl font-bold">
            {issues.filter((i) => i.status === "Resolved").length}
          </h2>
          <p className="text-gray-500 text-sm">Resolved</p>
        </div>
        <div className="p-5 bg-white rounded-xl shadow border-t-4 border-pink-500">
          <h2 className="text-2xl font-bold">
            {issues.filter((i) => i.assignedTo?._id === user._id).length}
          </h2>
          <p className="text-gray-500 text-sm">Assigned to You</p>
        </div>
      </div>

      <div className="space-y-4">
        {paginated.map((issue) => (
          <div
            key={issue._id}
            onClick={() => nav(`/issues/${issue._id}`)}
            className="bg-white p-5 rounded-xl shadow cursor-pointer hover:shadow-lg transition space-y-2"
          >
            <h3
              className="text-lg font-semibold"
              dangerouslySetInnerHTML={{ __html: highlight(issue.title, search) }}
            ></h3>

            <p
              className="text-gray-600 mt-1"
              dangerouslySetInnerHTML={{ __html: highlight(issue.description, search) }}
            ></p>

            <div className="flex justify-between mt-2 text-sm">
              <span className="font-medium">{issue.priority}</span>
              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  issue.status === "Resolved"
                    ? "bg-green-100 text-green-700"
                    : issue.status === "In Progress"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {issue.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className={`px-3 py-1 rounded border ${page === 1 ? "opacity-50" : ""}`}
          >
            Prev
          </button>

          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded border ${
                page === i + 1 ? "bg-purple-600 text-white" : "hover:bg-gray-100"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className={`px-3 py-1 rounded border ${page === totalPages ? "opacity-50" : ""}`}
          >
            Next
          </button>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center backdrop-blur">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-[90%] max-w-md animate-fadeIn">
            <h2 className="text-xl font-bold mb-3">Create New Issue</h2>

            <IssueForm
              onCreated={(newIssue) => {
                setIssues([newIssue, ...issues]);
                setShowNew(false);
              }}
            />

            <button
              onClick={() => setShowNew(false)}
              className="mt-3 px-4 py-2 border rounded w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
