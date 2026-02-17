import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useStore();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const showBackArrow = location.pathname.startsWith('/board/');

    return (
        <nav className="navbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {showBackArrow && (
                    <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
                        &#8592; {/* Left Arrow */}
                    </Link>
                )}
                <Link to="/" className="navbar-brand">
                    CollabPlatform
                </Link>
            </div>
            <div className="navbar-links">
                {isAuthenticated ? (
                    <>
                        <span className="nav-link">Welcome, {user?.username}</span>
                        <button onClick={handleLogout} className="btn" style={{ marginLeft: '1rem', backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn" style={{ marginRight: '0.5rem', backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.5)', color: 'white' }}>Login</Link>
                        <Link to="/register" className="btn" style={{ backgroundColor: 'white', color: '#0079bf' }}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
