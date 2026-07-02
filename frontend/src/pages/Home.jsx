import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();
  const dashboardLink =
    user?.role === "ADMIN" ? "/admin" : user?.role === "AGENT" ? "/agent" : "/dashboard";

  return (
    <div>
      <div className="bg-primary text-white text-center py-5">
        <div className="container">
          <h1 className="display-5 fw-bold">Complaint Management System</h1>
          <p className="lead">
            Simplifying complaint handling and improving transparency between users, agents,
            and administrators.
          </p>
          {user ? (
            <Link to={dashboardLink} className="btn btn-light btn-lg mt-2">
              Go to Dashboard
            </Link>
          ) : (
            <div className="mt-3">
              <Link to="/register" className="btn btn-light btn-lg me-2">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-outline-light btn-lg">
                Login
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4 text-center">
          <div className="col-md-4">
            <div className="card h-100 shadow-sm p-3">
              <h4>Submit & Track</h4>
              <p className="text-muted">
                Raise complaints in seconds and track their progress in real time.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card h-100 shadow-sm p-3">
              <h4>Direct Communication</h4>
              <p className="text-muted">
                Chat directly with the assigned agent for faster resolutions.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card h-100 shadow-sm p-3">
              <h4>Transparent Analytics</h4>
              <p className="text-muted">
                Admins get full visibility into performance and resolution trends.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
