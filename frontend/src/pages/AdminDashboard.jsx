import { useEffect, useState } from "react";
import { toast } from "react-toastify";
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

const AdminDashboard = () => {
  const { complaints, fetchComplaints } = useComplaints();
  const [analytics, setAnalytics] = useState(null);
  const [agents, setAgents] = useState([]);
  const [tab, setTab] = useState("analytics");
  const [users, setUsers] = useState([]);

  const loadAll = async () => {
    try {
      const [analyticsRes, agentsRes, usersRes] = await Promise.all([
        api.get("/admin/analytics"),
        api.get("/agents"),
        api.get("/admin/users"),
      ]);
      setAnalytics(analyticsRes.data.data);
      setAgents(agentsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (err) {
      toast.error("Failed to load admin data");
    }
  };

  useEffect(() => {
    fetchComplaints();
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssign = async (complaintId, agentUserId) => {
    if (!agentUserId) return;
    try {
      await api.put(`/agents/assign/${complaintId}`, { agentUserId });
      toast.success("Agent assigned");
      fetchComplaints();
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Assignment failed");
    }
  };

  const handleUserUpdate = async (userId, payload) => {
    try {
      await api.put(`/admin/users/${userId}`, payload);
      toast.success("User updated");
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Admin Dashboard</h2>

      <ul className="nav nav-tabs mb-4">
        {["analytics", "complaints", "agents", "users"].map((t) => (
          <li className="nav-item" key={t}>
            <button
              className={`nav-link ${tab === t ? "active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          </li>
        ))}
      </ul>

      {tab === "analytics" && analytics && (
        <div>
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="card text-center p-3 shadow-sm">
                <h6 className="text-muted">Total Users</h6>
                <h3>{analytics.totalUsers}</h3>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center p-3 shadow-sm">
                <h6 className="text-muted">Total Agents</h6>
                <h3>{analytics.totalAgents}</h3>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center p-3 shadow-sm">
                <h6 className="text-muted">Total Complaints</h6>
                <h3>{analytics.totalComplaints}</h3>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center p-3 shadow-sm">
                <h6 className="text-muted">Avg. Rating</h6>
                <h3>{analytics.avgRating}</h3>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <div className="card p-3 shadow-sm">
                <h6>Status Breakdown</h6>
                <ul className="list-group list-group-flush">
                  {analytics.statusBreakdown.map((s) => (
                    <li key={s._id} className="list-group-item d-flex justify-content-between">
                      {s._id} <span className="badge bg-primary">{s.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card p-3 shadow-sm">
                <h6>Category Breakdown</h6>
                <ul className="list-group list-group-flush">
                  {analytics.categoryBreakdown.map((c) => (
                    <li key={c._id} className="list-group-item d-flex justify-content-between">
                      {c._id} <span className="badge bg-primary">{c.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="card p-3 shadow-sm mt-3">
            <h6>Top Agents</h6>
            <ul className="list-group list-group-flush">
              {analytics.topAgents.map((a) => (
                <li key={a._id} className="list-group-item d-flex justify-content-between">
                  {a.user?.name} <span>Resolved: {a.resolvedCount} | Rating: {a.averageRating}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === "complaints" && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>User</th>
                <th>Status</th>
                <th>Assign Agent</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.user?.name}</td>
                  <td>
                    <span className={`badge bg-${statusColors[c.status]}`}>{c.status}</span>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      defaultValue={c.agent?._id || ""}
                      onChange={(e) => handleAssign(c._id, e.target.value)}
                    >
                      <option value="">-- Select Agent --</option>
                      {agents.map((a) => (
                        <option key={a.user._id} value={a.user._id}>
                          {a.user.name}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "agents" && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Active</th>
                <th>Resolved</th>
                <th>Avg Rating</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((a) => (
                <tr key={a._id}>
                  <td>{a.user?.name}</td>
                  <td>{a.user?.email}</td>
                  <td>{a.activeCount}</td>
                  <td>{a.resolvedCount}</td>
                  <td>{a.averageRating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      defaultValue={u.role}
                      onChange={(e) => handleUserUpdate(u._id, { role: e.target.value })}
                    >
                      <option value="USER">USER</option>
                      <option value="AGENT">AGENT</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>{u.isActive ? "Active" : "Deactivated"}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleUserUpdate(u._id, { isActive: !u.isActive })}
                    >
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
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

export default AdminDashboard;
