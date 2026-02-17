const List = require('../models/List');
const Board = require('../models/Board');

exports.getLists = async (req, res) => {
    try {
        const { boardId } = req.params;
        const lists = await List.find({ boardId }).sort({ position: 1 });
        res.json(lists);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.createList = async (req, res) => {
    try {
        const { title, boardId, position } = req.body;

        // Verify board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) return res.status(404).json({ msg: 'Board not found' });
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const newList = new List({
            title,
            boardId,
            position: position || 0
        });

        const list = await newList.save();

        if (req.broadcast) {
            req.broadcast(boardId, 'LIST_CREATED', list);
        }

        res.json(list);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.updateList = async (req, res) => {
    try {
        const { title, position } = req.body;
        let list = await List.findById(req.params.id);
        if (!list) return res.status(404).json({ msg: 'List not found' });

        const board = await Board.findById(list.boardId);
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        if (title) list.title = title;
        if (position !== undefined) list.position = position;

        await list.save();

        if (req.broadcast) {
            req.broadcast(list.boardId.toString(), 'LIST_UPDATED', list);
        }

        res.json(list);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.deleteList = async (req, res) => {
    try {
        let list = await List.findById(req.params.id);
        if (!list) return res.status(404).json({ msg: 'List not found' });

        const board = await Board.findById(list.boardId);
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const boardId = list.boardId.toString();
        // Option: Delete tasks in this list? Or move them?
        // For now, let's just delete the list. Tasks might become orphaned or should be deleted.
        // Better to delete tasks associated with this list.
        // const Task = require('../models/Task');
        // await Task.deleteMany({ listId: req.params.id }); 

        await List.findByIdAndDelete(req.params.id);

        if (req.broadcast) {
            req.broadcast(boardId, 'LIST_DELETED', { listId: req.params.id });
        }

        res.json({ msg: 'List removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
