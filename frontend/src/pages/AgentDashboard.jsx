import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useComplaints } from "../context/ComplaintContext";
import api from "../api/axios";

const statusColors = {
  PENDING: "secondary",
  ASSIGNED: "info",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
  REJECTED: "danger",
  CLOSED: "dark",
};

const AgentDashboard = () => {
  const { complaints, loading, fetchComplaints } = useComplaints();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchComplaints();
    const loadStats = async () => {
      try {
        const { data } = await api.get("/agents/me/stats");
        setStats(data.data);
      } catch (err) {
        console.error(err);
      }
    };
    loadStats();
  }, [fetchComplaints]);

  return (
    <div className="container py-4">
      <h2 className="mb-4">Agent Dashboard</h2>

      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card text-center p-3 shadow-sm">
              <h6 className="text-muted">Active</h6>
              <h3>{stats.activeCount}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center p-3 shadow-sm">
              <h6 className="text-muted">Resolved</h6>
              <h3>{stats.resolvedCount}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center p-3 shadow-sm">
              <h6 className="text-muted">Avg. Rating</h6>
              <h3>{stats.averageRating || "N/A"}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center p-3 shadow-sm">
              <h6 className="text-muted">Department</h6>
              <h3>{stats.department}</h3>
            </div>
          </div>
        </div>
      )}

      <h5 className="mb-3">Assigned Complaints</h5>
      {loading ? (
        <p>Loading...</p>
      ) : complaints.length === 0 ? (
        <p className="text-muted">No complaints assigned yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>User</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.user?.name}</td>
                  <td>{c.category}</td>
                  <td>
                    <span className={`badge bg-${statusColors[c.status]}`}>{c.status}</span>
                  </td>
                  <td>{c.priority}</td>
                  <td>
                    <Link to={`/complaints/${c._id}`} className="btn btn-sm btn-outline-primary">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
