import { useEffect } from 'react';
import { useStore } from '../store/useStore';

const ActivityLog = ({ boardId }) => {
    const { activities, fetchActivity } = useStore();

    useEffect(() => {
        fetchActivity(boardId);
    }, [fetchActivity, boardId]);

    return (
        <div style={{
            width: '300px',
            borderLeft: '1px solid #ccc',
            padding: '20px',
            backgroundColor: '#f9f9f9',
            overflowY: 'auto',
            height: '100%'
        }}>
            <h3>Activity Log</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activities.map(activity => (
                    <div key={activity._id} style={{ fontSize: '0.9em', borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
                        <div>
                            <strong>{activity.user?.username || 'Unknown'}</strong> {activity.action}
                        </div>
                        <div style={{ color: '#666', fontSize: '0.85em' }}>{activity.details}</div>
                        <div style={{ color: '#999', fontSize: '0.7em', marginTop: '4px' }}>
                            {new Date(activity.createdAt).toLocaleString()}
                        </div>
                    </div>
                ))}
                {activities.length === 0 && <div style={{ color: '#999' }}>No activity yet.</div>}
            </div>
        </div>
    );
};

export default ActivityLog;
