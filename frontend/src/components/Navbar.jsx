import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">FuelDash</Link>
      {user && (
        <div className="nav-right">
          <span className="who">{user.name} ({user.role})</span>
          <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
        </div>
      )}
    </header>
  );
}
