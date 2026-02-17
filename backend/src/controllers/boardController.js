const Board = require('../models/Board');
const List = require('../models/List');

exports.createBoard = async (req, res) => {
    try {
        const { title } = req.body;
        const newBoard = new Board({
            title,
            createdBy: req.user.id,
            members: [req.user.id] // Creator is automatically a member
        });

        const board = await newBoard.save();

        // Create default lists
        const defaultLists = ['Todo', 'In Progress', 'Done'];
        for (let i = 0; i < defaultLists.length; i++) {
            await new List({
                title: defaultLists[i],
                boardId: board._id,
                position: i
            }).save();
        }

        res.json(board);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getBoards = async (req, res) => {
    try {
        // Find boards where the user is a member
        const boards = await Board.find({ members: req.user.id }).sort({ createdAt: -1 });
        res.json(boards);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getBoard = async (req, res) => {
    try {
        const board = await Board.findById(req.params.id).populate('members', '-password');
        if (!board) return res.status(404).json({ msg: 'Board not found' });

        // Check if user is a member
        if (!board.members.some(member => member._id.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        res.json(board);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Board not found' });
        res.status(500).send('Server error');
    }
};

exports.deleteBoard = async (req, res) => {
    try {
        const board = await Board.findById(req.params.id);
        if (!board) return res.status(404).json({ msg: 'Board not found' });

        // Check if user is creator
        if (board.createdBy.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized to delete this board' });
        }

        await Board.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Board removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Board not found' });
        res.status(500).send('Server error');
    }
};
