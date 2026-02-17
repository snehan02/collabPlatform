import { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const register = useStore((state) => state.register);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Registration failed. Username might be taken.');
        }
    };

    return (
        <>
            <Navbar />
            <div className="auth-container">
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#172b4d' }}>Create an Account</h2>
                {error && <div style={{ color: '#eb5a46', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input
                            type="text"
                            className="form-input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}>
                        Register
                    </button>
                </form>
                <div className="form-footer">
                    Already have an account? <Link to="/login" style={{ color: '#0079bf', textDecoration: 'none' }}>Login</Link>
                </div>
            </div>
        </>
    );
};

export default Register;
