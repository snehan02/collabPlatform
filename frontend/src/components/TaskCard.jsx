import { useStore } from '../store/useStore';
import { useState } from 'react';

const TaskCard = ({ task, onDragStart }) => {
    const { updateTask, currentBoard, lists } = useStore();
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showMove, setShowMove] = useState(false);

    // Assign user logic
    const handleAssign = (userId) => {
        const newAssignees = task.assignedTo.some(u => u._id === userId)
            ? task.assignedTo.filter(u => u._id !== userId)
            : [...task.assignedTo, { _id: userId }];
        updateTask(task._id, { assignedTo: newAssignees.map(u => u._id) });
    };

    const handleMove = (listId) => {
        updateTask(task._id, { listId });
        setShowMove(false);
    };

    const filteredMembers = currentBoard?.members?.filter(member =>
        member.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div
            draggable
            onDragStart={(e) => onDragStart(e, task._id)}
            style={{
                backgroundColor: 'white',
                padding: '10px',
                borderRadius: '4px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                cursor: 'grab',
                marginBottom: '8px',
                position: 'relative'
            }}
        >
            <div style={{ fontWeight: '500', marginBottom: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span>{task.title}</span>
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => setShowMove(!showMove)}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1.2em', padding: '0 5px' }}
                    >
                        …
                    </button>
                    {showMove && (
                        <div style={{
                            position: 'absolute', top: '100%', right: 0, zIndex: 20,
                            backgroundColor: 'white', border: '1px solid #ccc', borderRadius: '4px',
                            padding: '5px', width: '120px', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                        }}>
                            <div style={{ fontSize: '0.8em', fontWeight: 'bold', marginBottom: '5px', borderBottom: '1px solid #eee' }}>Move to...</div>
                            {lists.filter(l => l._id !== task.listId).map(list => (
                                <div
                                    key={list._id}
                                    onClick={() => handleMove(list._id)}
                                    style={{ padding: '4px', cursor: 'pointer', fontSize: '0.9em', hover: { backgroundColor: '#f0f0f0' } }}
                                >
                                    {list.title}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {task.description && <div style={{ fontSize: '0.8em', color: '#666', marginBottom: '8px' }}>{task.description}</div>}

            {/* Assignees */}
            <div style={{ marginTop: '5px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {task.assignedTo?.map((user, idx) => (
                    <span key={idx} title={user.username} style={{
                        width: '24px', height: '24px', borderRadius: '50%',
                        backgroundColor: '#0079bf', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7em'
                    }}>
                        {user.username?.charAt(0).toUpperCase()}
                    </span>
                ))}
                <div style={{ position: 'relative', display: 'inline-block' }}>
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        style={{ width: '24px', height: '24px', borderRadius: '50%', border: '1px dashed #ccc', background: 'none', cursor: 'pointer' }}
                    >+</button>

                    {isEditing && (
                        <div style={{
                            position: 'absolute', top: '100%', left: 0, zIndex: 10,
                            backgroundColor: 'white', border: '1px solid #ccc', borderRadius: '4px',
                            padding: '5px', width: '180px', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                        }}>
                            <div style={{ marginBottom: '5px' }}>
                                <input
                                    type="text"
                                    placeholder="Search members..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ width: '100%', padding: '4px', boxSizing: 'border-box' }}
                                />
                            </div>
                            <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                                {filteredMembers?.map(member => (
                                    <div
                                        key={member._id}
                                        onClick={() => handleAssign(member._id)}
                                        style={{
                                            padding: '4px', cursor: 'pointer', fontSize: '0.9em',
                                            backgroundColor: task.assignedTo?.some(u => u._id === member._id) ? '#e6f7ff' : 'transparent',
                                            borderBottom: '1px solid #eee'
                                        }}
                                    >
                                        {member.username || member._id}
                                    </div>
                                )) || <div>No members found</div>}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaskCard;
