import "./navigbar.css";
import { Link ,useNavigate } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const Navbar = ({ isLoggedIn, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (typeof onLogout === 'function') {
      onLogout();
    }
    navigate('/home');
  };

  return (
    <nav className="navbar">
      <div className="navbar-header">
        <button className="menu-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className={`navbar-left ${isOpen ? "show" : ""}`}>
        <Link to="/Home">
          <button className="navbar-button">Home</button>
        </Link>
        <Link to="/info">
          <button className="navbar-button">Info</button>
        </Link>
        <Link to="/UsersR">
          <button className="navbar-button">Users</button>
        </Link>
        <Link to="/addVideos">
          <button className="navbar-button">Videos</button>
        </Link>
      </div>

      <div className={`navbar-right ${isOpen ? "show" : ""}`}>
        {isLoggedIn ? (
          <button className="navbar-button" onClick={handleLogout}>
            Log Out
          </button>
        ) : (
          <>
            <Link to="/Login">
              <button className="navbar-button">Log In</button>
            </Link>
            <Link to="/SignIn">
              <button className="sign-button">Sign In</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;


