import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import ActivityLog from '../components/ActivityLog';

const Board = () => {
    const { id } = useParams();
    const { currentBoard, lists, tasks, fetchBoard, fetchTasks, createList, createTask, updateTask } = useStore();
    const [newListName, setNewListName] = useState('');
    const [newTaskTitles, setNewTaskTitles] = useState({});
    const [showActivity, setShowActivity] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);

    console.log('Board Component Rendered', { id, currentBoard, lists, tasks });

    useEffect(() => {
        console.log('Fetching board:', id);
        fetchBoard(id);
    }, [fetchBoard, id]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (id) {
                console.log('Fetching tasks:', { id, searchQuery, page });
                fetchTasks(id, { search: searchQuery, page });
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [fetchTasks, id, searchQuery, page]);


    const handleCreateList = async (e) => {
        e.preventDefault();
        if (newListName.trim()) {
            await createList(newListName, id);
            setNewListName('');
        }
    };

    const handleCreateTask = async (e, listId) => {
        e.preventDefault();
        const title = newTaskTitles[listId];
        if (title?.trim()) {
            await createTask({
                title,
                boardId: id,
                listId,
                status: 'Todo' // Deprecated but might be needed by backend schema default? No, schema has default.
            });
            setNewTaskTitles({ ...newTaskTitles, [listId]: '' });
        }
    };

    const onDragStart = (e, taskId) => {
        e.dataTransfer.setData('taskId', taskId);
    };

    const onDragOver = (e) => {
        e.preventDefault();
    };

    const onDrop = (e, listId) => {
        const taskId = e.dataTransfer.getData('taskId');
        updateTask(taskId, { listId });
    };

    if (!currentBoard) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
            <Navbar />
            <div style={{ flexGrow: 1, display: 'flex', overflow: 'hidden' }}>
                <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', padding: '20px', overflowX: 'auto' }}>
                    <header style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h1 style={{ margin: 0 }}>{currentBoard.title}</h1>
                            <button onClick={() => setShowActivity(!showActivity)} className="btn" style={{ fontSize: '0.9rem', padding: '5px 10px' }}>
                                {showActivity ? 'Hide Activity' : 'Show Activity'}
                            </button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="form-input"
                                style={{ padding: '5px', width: '200px' }}
                            />
                            <div style={{ display: 'flex', gap: '5px' }}>
                                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn">&lt;</button>
                                <span style={{ display: 'flex', alignItems: 'center', padding: '0 5px' }}>{page}</span>
                                <button onClick={() => setPage(page + 1)} className="btn">&gt;</button>
                            </div>
                        </div>

                        <form onSubmit={handleCreateList} style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                value={newListName}
                                onChange={(e) => setNewListName(e.target.value)}
                                placeholder="Add another list"
                                className="form-input"
                                style={{ width: '200px' }}
                            />
                            <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>Add List</button>
                        </form>
                    </header>

                    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', height: '100%' }}>
                        {Array.isArray(lists) && lists.map(list => (
                            <div
                                key={list._id}
                                onDragOver={onDragOver}
                                onDrop={(e) => onDrop(e, list._id)}
                                style={{
                                    flex: '0 0 320px',
                                    backgroundColor: '#ebecf0',
                                    borderRadius: '8px',
                                    padding: '10px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    maxHeight: '100%'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <h3 style={{ margin: 0, paddingLeft: '8px', fontSize: '1rem', color: '#172b4d' }}>{list.title}</h3>
                                    {/* <span style={{cursor:'pointer'}}>...</span> */}
                                </div>

                                <div style={{ flexGrow: 1, overflowY: 'auto', paddingRight: '4px', marginBottom: '10px' }}>
                                    {Array.isArray(tasks) && tasks.filter(t => t.listId === list._id).map(task => (
                                        <TaskCard key={task._id} task={task} onDragStart={onDragStart} />
                                    ))}
                                </div>

                                <form onSubmit={(e) => handleCreateTask(e, list._id)} style={{ padding: '0 4px' }}>
                                    <input
                                        type="text"
                                        value={newTaskTitles[list._id] || ''}
                                        onChange={(e) => setNewTaskTitles({ ...newTaskTitles, [list._id]: e.target.value })}
                                        placeholder="+ Add a card"
                                        style={{
                                            width: '100%', padding: '8px', borderRadius: '4px', border: 'none',
                                            boxShadow: 'none', backgroundColor: 'transparent', cursor: 'pointer'
                                        }}
                                        className="card-composer"
                                    />
                                </form>
                            </div>
                        ))}
                    </div>
                </div>

                {showActivity && <ActivityLog boardId={id} />}
            </div>
        </div>
    );
};

export default Board;
