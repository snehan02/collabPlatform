import { create } from 'zustand';
import api from '../api/axios';

export const useStore = create((set, get) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
    boards: [],
    currentBoard: null,
    lists: [],
    tasks: [],
    activities: [],
    socket: null,

    // Auth Actions
    login: async (username, password) => {
        try {
            const res = await api.post('/auth/login', { username, password });
            const { token, user } = res.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            set({ token, user, isAuthenticated: true });
            get().connectSocket();
            return true;
        } catch (error) {
            console.error('Login error:', error);
            return false;
        }
    },

    register: async (username, password) => {
        try {
            const res = await api.post('/auth/register', { username, password });
            const { token, user } = res.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            set({ token, user, isAuthenticated: true });
            get().connectSocket();
            return true;
        } catch (error) {
            console.error('Register error:', error);
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        const socket = get().socket;
        if (socket) {
            socket.close();
        }
        set({ token: null, user: null, isAuthenticated: false, boards: [], currentBoard: null, lists: [], tasks: [], socket: null });
    },

    // Board Actions
    fetchBoards: async () => {
        try {
            const res = await api.get('/boards');
            set({ boards: res.data });
        } catch (error) {
            console.error('Fetch boards error:', error);
        }
    },

    createBoard: async (title) => {
        try {
            const res = await api.post('/boards', { title });
            set((state) => ({ boards: [res.data, ...state.boards] }));
            return res.data;
        } catch (error) {
            console.error('Create board error:', error);
        }
    },

    deleteBoard: async (id) => {
        try {
            await api.delete(`/boards/${id}`);
            set((state) => ({ boards: state.boards.filter(b => b._id !== id) }));
        } catch (error) {
            console.error('Delete board error:', error);
        }
    },

    fetchBoard: async (id) => {
        try {
            const res = await api.get(`/boards/${id}`);
            set({ currentBoard: res.data });

            // Fetch Lists
            const listsRes = await api.get(`/lists/${id}`);
            set({ lists: listsRes.data });

            // Fetch tasks for the board
            // const tasksRes = await api.get(`/tasks/${id}`);
            // set({ tasks: tasksRes.data });
            await get().fetchTasks(id);

            // Fetch activity
            get().fetchActivity(id);

            // Join board room if socket exists
            get().joinBoard(id);

            return res.data;
        } catch (error) {
            console.error('Fetch board error:', error);
        }
    },

    fetchTasks: async (boardId, params = {}) => {
        try {
            const { search = '', page = 1 } = params;
            const res = await api.get(`/tasks/${boardId}`, { params: { search, page } });
            set({ tasks: res.data });
        } catch (error) {
            console.error('Fetch tasks error:', error);
        }
    },

    // List Actions
    createList: async (title, boardId) => {
        try {
            const res = await api.post('/lists', { title, boardId });
            // WS will handle update, but optimistic:
            set(state => ({ lists: [...state.lists, res.data] }));
        } catch (error) {
            console.error('Create list error:', error);
        }
    },

    deleteList: async (id) => {
        try {
            await api.delete(`/lists/${id}`);
            set(state => ({ lists: state.lists.filter(l => l._id !== id) }));
        } catch (error) {
            console.error('Delete list error:', error);
        }
    },

    // Task Actions
    createTask: async (taskData) => {
        try {
            const res = await api.post('/tasks', taskData);
            // WS handles update
        } catch (error) {
            console.error('Create task error:', error);
        }
    },

    updateTask: async (taskId, updates) => {
        try {
            // Optimistic update for simple fields
            set(state => ({
                tasks: state.tasks.map(t => t._id === taskId ? { ...t, ...updates } : t)
            }));
            await api.put(`/tasks/${taskId}`, updates);
        } catch (error) {
            console.error('Update task error:', error);
            // Revert?
        }
    },

    // Activity Actions
    fetchActivity: async (boardId) => {
        try {
            const res = await api.get(`/activity/${boardId}`);
            set({ activities: res.data });
        } catch (error) {
            console.error('Fetch activity error:', error);
        }
    },

    // WebSocket Actions
    connectSocket: () => {
        if (get().socket) return;

        const socket = new WebSocket('ws://localhost:5001');

        socket.onopen = () => {
            console.log('WS Connected');
            const currentBoard = get().currentBoard;
            if (currentBoard) {
                get().joinBoard(currentBoard._id);
            }
        };

        socket.onmessage = (event) => {
            try {
                const { type, payload } = JSON.parse(event.data);
                set((state) => {
                    switch (type) {
                        case 'LIST_CREATED':
                            if (state.lists.some(l => l._id === payload._id)) return state;
                            return { lists: [...state.lists, payload].sort((a, b) => a.position - b.position) };
                        case 'LIST_UPDATED':
                            return { lists: state.lists.map(l => l._id === payload._id ? payload : l) };
                        case 'LIST_DELETED':
                            return { lists: state.lists.filter(l => l._id !== payload.listId) };
                        case 'TASK_CREATED':
                            if (state.tasks.some(t => t._id === payload._id)) return state;
                            return { tasks: [...state.tasks, payload] };
                        case 'TASK_UPDATED':
                            return { tasks: state.tasks.map(t => t._id === payload._id ? payload : t) };
                        case 'TASK_DELETED':
                            return { tasks: state.tasks.filter(t => t._id !== payload.taskId) };
                        case 'ACTIVITY_LOG':
                            return { activities: [payload, ...state.activities] };
                        default:
                            return state;
                    }
                });
            } catch (e) {
                console.error('WS Message Error:', e);
            }
        };

        socket.onclose = () => {
            console.log('WS Disconnected');
            set({ socket: null });
        };

        set({ socket });
    },

    joinBoard: (boardId) => {
        const socket = get().socket;
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: 'JOIN_BOARD', boardId }));
        }
    }
}));
