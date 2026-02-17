const Task = require('../models/Task');
const Board = require('../models/Board');
const Activity = require('../models/Activity');

// Helper for activity logging
const logActivity = async (req, action, details, entityId, entityType) => {
    try {
        const boardId = req.body.boardId || (req.task && req.task.boardId) || (req.board && req.board._id);

        // If we don't have boardId readily available in req, we might need to fetch it.
        // But let's try to pass it or ensure it's in the object.

        if (!boardId) return; // Should not happen if logic is correct

        const activity = new Activity({
            boardId,
            user: req.user.id,
            action,
            details,
            entityId,
            entityType
        });
        await activity.save();

        if (req.broadcast) {
            // Populate user for frontend display
            await activity.populate('user', 'username');
            req.broadcast(boardId.toString(), 'ACTIVITY_LOG', activity);
        }
    } catch (err) {
        console.error('Activity Log Error:', err);
    }
};

exports.createTask = async (req, res) => {
    try {
        const { title, description, boardId, listId, priority, dueDate, assignedTo } = req.body;

        const board = await Board.findById(boardId);
        if (!board) return res.status(404).json({ msg: 'Board not found' });
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const newTask = new Task({
            title,
            description,
            boardId,
            listId,
            priority,
            dueDate,
            assignedTo: assignedTo || []
        });

        const task = await newTask.save();

        req.task = task; // For activity logging context
        await logActivity(req, 'created task', `Created task "${title}"`, task._id, 'Task');

        await task.populate('assignedTo', 'username');

        if (req.broadcast) {
            req.broadcast(boardId, 'TASK_CREATED', task);
        }

        res.json(task);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getTasks = async (req, res) => {
    try {
        const { boardId } = req.params;
        const { page = 1, limit = 50, search } = req.query;

        const board = await Board.findById(boardId);
        if (!board) return res.status(404).json({ msg: 'Board not found' });
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const query = { boardId };
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        // In getTasks
        const tasks = await Task.find(query)
            .sort({ position: 1, createdAt: 1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .populate('assignedTo', 'username');

        res.json(tasks);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { title, description, listId, position, assignedTo, priority, dueDate } = req.body;

        let task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ msg: 'Task not found' });

        const board = await Board.findById(task.boardId);
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        let changes = [];
        if (title && title !== task.title) {
            changes.push(`renamed to "${title}"`);
            task.title = title;
        }
        if (description) task.description = description;
        if (listId && listId !== task.listId.toString()) {
            changes.push('moved to a different list');
            task.listId = listId;
        }
        if (position !== undefined) task.position = position;
        if (assignedTo) {
            // Basic check, improved diffing could be done
            task.assignedTo = assignedTo;
            changes.push('updated assignees');
        }
        if (priority) task.priority = priority;
        if (dueDate) task.dueDate = dueDate;

        await task.save();
        await task.populate('assignedTo', 'username');

        if (changes.length > 0) {
            req.task = task;
            await logActivity(req, 'updated task', `Task "${task.title}": ${changes.join(', ')}`, task._id, 'Task');
        }

        if (req.broadcast) {
            req.broadcast(task.boardId.toString(), 'TASK_UPDATED', task);
        }

        res.json(task);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.deleteTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ msg: 'Task not found' });

        const board = await Board.findById(task.boardId);
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const boardId = task.boardId.toString();
        const taskTitle = task.title;

        await Task.findByIdAndDelete(req.params.id);

        // Mock req object for activity since task is deleted, need boardId
        req.task = { boardId: boardId };
        await logActivity(req, 'deleted task', `Deleted task "${taskTitle}"`, req.params.id, 'Task');

        if (req.broadcast) {
            req.broadcast(boardId, 'TASK_DELETED', { taskId: req.params.id });
        }

        res.json({ msg: 'Task removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
