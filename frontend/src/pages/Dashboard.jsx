import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { boards, fetchBoards, createBoard, deleteBoard, user } = useStore();
    const [newBoardTitle, setNewBoardTitle] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchBoards();
    }, [fetchBoards]);

    const handleCreateBoard = async (e) => {
        e.preventDefault();
        if (newBoardTitle.trim()) {
            const newBoard = await createBoard(newBoardTitle);
            setNewBoardTitle('');
            if (newBoard && newBoard._id) {
                navigate(`/board/${newBoard._id}`);
            }
        }
    };

    return (
        <>
            <Navbar />
            <div className="dashboard-container">
                <div className="dashboard-header">
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Your Boards</h1>
                </div>

                <div className="create-board-section">
                    <form onSubmit={handleCreateBoard} style={{ display: 'flex', gap: '1rem', maxWidth: '600px' }}>
                        <input
                            type="text"
                            placeholder="Enter board title..."
                            className="form-input"
                            value={newBoardTitle}
                            onChange={(e) => setNewBoardTitle(e.target.value)}
                            required
                            style={{ flexGrow: 1 }}
                        />
                        <button type="submit" className="btn btn-primary">
                            Create Board
                        </button>
                    </form>
                </div>

                <div className="board-grid">
                    {boards.map((board) => (
                        <div key={board._id} style={{ position: 'relative' }}>
                            <Link to={`/board/${board._id}`} className="board-card" style={{ textDecoration: 'none', display: 'block' }}>
                                <h3 style={{ margin: '0 0 0.5rem 0', color: '#172b4d' }}>{board.title}</h3>
                                <p style={{ margin: 0, color: '#5e6c84', fontSize: '0.9rem' }}>{board.members.length} members</p>
                                <div style={{ marginTop: '1rem', height: '60px', backgroundColor: '#f4f5f7', borderRadius: '4px' }}></div>
                            </Link>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (window.confirm('Are you sure you want to delete this board?')) {
                                        deleteBoard(board._id);
                                    }
                                }}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#eb5a46',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '1.2rem',
                                    padding: '5px'
                                }}
                                title="Delete Board"
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default Dashboard;
