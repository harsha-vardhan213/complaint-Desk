import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useComplaints } from "../context/ComplaintContext";
import { useAuth } from "../context/AuthContext";

const statusOptions = ["PENDING", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "REJECTED", "CLOSED"];

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentComplaint, fetchComplaintById, updateStatus, sendMessage, loading } =
    useComplaints();
  const [message, setMessage] = useState("");
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchComplaintById(id);
  }, [id, fetchComplaintById]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentComplaint?.messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    await sendMessage(id, message);
    setMessage("");
  };

  const handleStatusChange = async (e) => {
    await updateStatus(id, e.target.value);
  };

  if (loading || !currentComplaint) {
    return <div className="container py-4">Loading complaint...</div>;
  }

  const canManageStatus = user.role === "AGENT" || user.role === "ADMIN";

  return (
    <div className="container py-4">
      <button className="btn btn-link mb-3 ps-0" onClick={() => navigate(-1)}>
        &larr; Back
      </button>

      <div className="row g-4">
        <div className="col-md-7">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <h4>{currentComplaint.title}</h4>
                <span className="badge bg-primary">{currentComplaint.status}</span>
              </div>
              <p className="text-muted mb-1">
                Category: {currentComplaint.category} | Priority: {currentComplaint.priority}
              </p>
              <p>{currentComplaint.description}</p>
              <hr />
              <p className="mb-1">
                <strong>Submitted by:</strong> {currentComplaint.user?.name} (
                {currentComplaint.user?.email})
              </p>
              <p className="mb-0">
                <strong>Agent:</strong>{" "}
                {currentComplaint.agent ? currentComplaint.agent.name : "Not yet assigned"}
              </p>

              {canManageStatus && (
                <div className="mt-3">
                  <label className="form-label">Update Status</label>
                  <select
                    className="form-select"
                    value={currentComplaint.status}
                    onChange={handleStatusChange}
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {user.role === "USER" &&
                ["RESOLVED", "CLOSED"].includes(currentComplaint.status) && (
                  <Link
                    to={`/feedback/${currentComplaint._id}`}
                    className="btn btn-success mt-3"
                  >
                    Give Feedback
                  </Link>
                )}
            </div>
          </div>

          {/* Status History */}
          <div className="card shadow-sm">
            <div className="card-body">
              <h6>Status History</h6>
              <ul className="list-group list-group-flush">
                {currentComplaint.statusHistory?.map((h, idx) => (
                  <li key={idx} className="list-group-item d-flex justify-content-between">
                    <span>{h.status}</span>
                    <small className="text-muted">
                      {new Date(h.changedAt).toLocaleString()}
                    </small>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="col-md-5">
          <div className="card shadow-sm h-100 d-flex flex-column">
            <div className="card-header">Chat</div>
            <div className="card-body" style={{ overflowY: "auto", maxHeight: "400px" }}>
              {currentComplaint.messages?.length === 0 && (
                <p className="text-muted">No messages yet.</p>
              )}
              {currentComplaint.messages?.map((m, idx) => (
                <div
                  key={idx}
                  className={`mb-2 d-flex ${
                    m.senderRole === user.role ? "justify-content-end" : "justify-content-start"
                  }`}
                >
                  <div
                    className={`p-2 rounded ${
                      m.senderRole === user.role ? "bg-primary text-white" : "bg-light"
                    }`}
                    style={{ maxWidth: "75%" }}
                  >
                    <div className="small fw-bold">{m.senderRole}</div>
                    <div>{m.text}</div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSend} className="card-footer d-flex gap-2">
              <input
                className="form-control"
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="btn btn-primary" type="submit">
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetails;
