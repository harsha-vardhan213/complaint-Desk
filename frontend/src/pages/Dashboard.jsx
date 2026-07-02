import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useComplaints } from "../context/ComplaintContext";

const statusColors = {
  PENDING: "secondary",
  ASSIGNED: "info",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
  REJECTED: "danger",
  CLOSED: "dark",
};

const Dashboard = () => {
  const { complaints, loading, fetchComplaints, createComplaint } = useComplaints();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "OTHER",
    priority: "MEDIUM",
  });

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await createComplaint(form);
    if (result.success) {
      setForm({ title: "", description: "", category: "OTHER", priority: "MEDIUM" });
      setShowForm(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Complaints</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "+ New Complaint"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-4 shadow-sm mb-4">
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              className="form-control"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="BILLING">Billing</option>
                <option value="TECHNICAL">Technical</option>
                <option value="SERVICE_QUALITY">Service Quality</option>
                <option value="DELIVERY">Delivery</option>
                <option value="PRODUCT">Product</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Priority</label>
              <select
                className="form-select"
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-success">
            Submit Complaint
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading complaints...</p>
      ) : complaints.length === 0 ? (
        <p className="text-muted">No complaints yet. Submit one to get started.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.category}</td>
                  <td>
                    <span className={`badge bg-${statusColors[c.status]}`}>{c.status}</span>
                  </td>
                  <td>{c.priority}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/complaints/${c._id}`} className="btn btn-sm btn-outline-primary">
                      View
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

export default Dashboard;
