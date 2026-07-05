import { useEffect, useMemo, useState } from 'react';
import './App.css';

const loginForm = { email: '', password: '' };
const registerForm = { name: '', email: '', password: '', role: 'USER' };
const complaintForm = { title: '', description: '', assignedTo: '' };

function App() {
  const [page, setPage] = useState('landing');
  const [auth, setAuth] = useState({ token: '', user: null });
  const [login, setLogin] = useState(loginForm);
  const [register, setRegister] = useState(registerForm);
  const [complaints, setComplaints] = useState([]);
  const [agents, setAgents] = useState([]);
  const [stats, setStats] = useState(null);
  const [complaint, setComplaint] = useState(complaintForm);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const isLoggedIn = Boolean(auth.token);
  const authHeader = useMemo(
    () => ({ Authorization: auth.token ? `Bearer ${auth.token}` : '' }),
    [auth.token],
  );

  useEffect(() => {
    if (isLoggedIn) {
      loadComplaints();
      if (auth.user?.role === 'USER') {
        loadAgents();
      }
      if (auth.user?.role === 'ADMIN') {
        loadStats();
      }
    }
  }, [isLoggedIn, auth.user]);

  const handleInput = (event, formType) => {
    const { name, value } = event.target;
    if (formType === 'login') {
      setLogin((prev) => ({ ...prev, [name]: value }));
    } else {
      setRegister((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleComplaintInput = (event) => {
    const { name, value } = event.target;
    setComplaint((prev) => ({ ...prev, [name]: value }));
  };

  const loadAgents = async () => {
    try {
      const data = await sendRequest('/api/agents', {
        headers: { ...authHeader, 'Content-Type': 'application/json' },
      });
      setAgents(data);
    } catch {
      setAgents([]);
    }
  };

  const loadStats = async () => {
    try {
      const data = await sendRequest('/api/admin/stats', {
        headers: { ...authHeader, 'Content-Type': 'application/json' },
      });
      setStats(data);
    } catch {
      setStats(null);
    }
  };

  const sendRequest = async (url, options = {}) => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(url, options);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');
      return data;
    } catch (error) {
      setMessage(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    await sendRequest('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(register),
    });
    setMessage('Registration successful. Please log in.');
    setPage('login');
    setRegister(registerForm);
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    const data = await sendRequest('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(login),
    });
    setAuth({ token: data.token, user: data.user });
    setLogin(loginForm);
  };

  const loadComplaints = async () => {
    const data = await sendRequest('/api/complaints', {
      headers: { ...authHeader, 'Content-Type': 'application/json' },
    });
    setComplaints(data);
  };

  const handleSubmitComplaint = async (event) => {
    event.preventDefault();
    await sendRequest('/api/complaints', {
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify(complaint),
    });
    setComplaint(complaintForm);
    await loadComplaints();
    setMessage('Complaint submitted successfully and assigned to an agent.');
  };

  const handleLogout = () => {
    setAuth({ token: '', user: null });
    setComplaints([]);
    setPage('landing');
  };

  if (!isLoggedIn && page === 'landing') {
    return (
      <div className="app landing-page">
        <section className="hero-card">
          <div className="hero-content">
            <h1>Complaint Management System</h1>
            <p>Simplifying complaint handling and improving transparency between users, agents, and administrators.</p>
            <div className="hero-actions">
              <button type="button" className="button-primary" onClick={() => setPage('register')}>Get Started</button>
              <button type="button" className="button-secondary" onClick={() => setPage('login')}>Login</button>
            </div>
          </div>
        </section>

        <section className="feature-grid">
          <div className="feature-card">
            <h3>Submit & Track</h3>
            <p>Raise complaints in seconds and follow progress until resolution.</p>
          </div>
          <div className="feature-card">
            <h3>Direct Communication</h3>
            <p>Connect with assigned agents for faster updates and resolution.</p>
          </div>
          <div className="feature-card">
            <h3>Transparent Analytics</h3>
            <p>Admins get clear insights into complaint status and agent performance.</p>
          </div>
        </section>
      </div>
    );
  }

  if (!isLoggedIn && page === 'login') {
    return (
      <div className="app auth-page">
        <div className="card auth-card">
          <h1>Login</h1>
          <form onSubmit={handleLogin}>
            <label>
              Email
              <input name="email" type="email" value={login.email} onChange={(event) => handleInput(event, 'login')} placeholder="user@example.com" required />
            </label>
            <label>
              Password
              <input name="password" type="password" value={login.password} onChange={(event) => handleInput(event, 'login')} placeholder="Password" required />
            </label>
            <button type="submit" disabled={loading}>Login</button>
          </form>
          <p className="note">New here? <button type="button" className="link-button" onClick={() => { setPage('register'); setMessage(''); }}>Create an account</button></p>
          <p className="note">Admin users must log in with credentials from the backend .env file; admin registration is disabled.</p>
          {message && <div className="message">{message}</div>}
        </div>
      </div>
    );
  }

  if (!isLoggedIn && page === 'register') {
    return (
      <div className="app auth-page">
        <div className="card auth-card">
          <h1>Register</h1>
          <form onSubmit={handleRegister}>
            <label>
              Name
              <input name="name" value={register.name} onChange={(event) => handleInput(event, 'register')} placeholder="Full name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" value={register.email} onChange={(event) => handleInput(event, 'register')} placeholder="user@example.com" required />
            </label>
            <label>
              Password
              <input name="password" type="password" value={register.password} onChange={(event) => handleInput(event, 'register')} placeholder="Password" required />
            </label>
            <label>
              Register as
              <select name="role" value={register.role} onChange={(event) => handleInput(event, 'register')}>
                <option value="USER">User</option>
                <option value="AGENT">Agent</option>
              </select>
            </label>
            <button type="submit" disabled={loading}>Create Account</button>
          </form>
          <p className="note">Already have an account? <button type="button" className="link-button" onClick={() => { setPage('login'); setMessage(''); }}>Login now</button></p>
          <p className="note">Admin users must log in with credentials from the backend .env file; admin registration is disabled.</p>
          {message && <div className="message">{message}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="app dashboard-page">
      <div className="top-bar">
        <div>
          <p className="small-label">ComplaintDesk</p>
          <h1>Welcome, {auth.user?.name}</h1>
          <p className="note">Role: {auth.user?.role}</p>
        </div>
        <button className="button-outline" type="button" onClick={handleLogout}>Logout</button>
      </div>

      {auth.user?.role === 'USER' && (
        <section className="complaint-form-card card">
          <h2>Submit a new complaint</h2>
          <form onSubmit={handleSubmitComplaint}>
            <label>
              Title
              <input name="title" value={complaint.title} onChange={handleComplaintInput} placeholder="Complaint title" required />
            </label>
            <label>
              Description
              <textarea name="description" value={complaint.description} onChange={handleComplaintInput} placeholder="Describe your issue" required />
            </label>
            <label>
              Assign to agent
              <select name="assignedTo" value={complaint.assignedTo} onChange={handleComplaintInput} required>
                <option value="">Select agent</option>
                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>{agent.name} ({agent.email})</option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={loading || agents.length === 0}>Submit Complaint</button>
          </form>
        </section>
      )}

      <section className="card list-card">
        <div className="list-header">
          <h2>{auth.user?.role === 'AGENT' ? 'Assigned Complaints' : auth.user?.role === 'ADMIN' ? 'System Summary' : 'My Complaints'}</h2>
          {auth.user?.role !== 'ADMIN' && <button type="button" className="button-inline" onClick={loadComplaints}>Refresh</button>}
        </div>

        {auth.user?.role === 'ADMIN' ? (
          <div className="stats-grid">
            <div className="stat-card">
              <p>Total users</p>
              <strong>{stats?.totalUsers ?? '-'}</strong>
            </div>
            <div className="stat-card">
              <p>Total agents</p>
              <strong>{stats?.totalAgents ?? '-'}</strong>
            </div>
            <div className="stat-card">
              <p>Total complaints</p>
              <strong>{stats?.totalComplaints ?? '-'}</strong>
            </div>
            <div className="stat-card">
              <p>Open complaints</p>
              <strong>{stats?.openComplaints ?? '-'}</strong>
            </div>
            <div className="stat-card">
              <p>Resolved complaints</p>
              <strong>{stats?.resolvedComplaints ?? '-'}</strong>
            </div>
          </div>
        ) : complaints.length === 0 ? (
          <p>{auth.user?.role === 'AGENT' ? 'No complaints assigned to you yet.' : 'No complaints yet. Submit one to get started.'}</p>
        ) : (
          <ul className="complaint-list">
            {complaints.map((item) => (
              <li key={item._id || item.id}>
                <div className="complaint-row">
                  <strong>{item.title}</strong>
                  <span className="status-chip">{item.status || 'OPEN'}</span>
                </div>
                <p>{item.description}</p>
                <p className="meta">Assigned to: {item.assignedTo?.name || 'Pending assignment'}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {message && <div className="message">{message}</div>}
    </div>
  );
}

export default App;
