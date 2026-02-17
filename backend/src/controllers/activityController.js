const Activity = require('../models/Activity');
const Board = require('../models/Board');

exports.getBoardActivity = async (req, res) => {
    try {
        const { boardId } = req.params;
        const { limit = 50 } = req.query;

        const board = await Board.findById(boardId);
        if (!board) return res.status(404).json({ msg: 'Board not found' });
        if (!board.members.some(member => member.toString() === req.user.id)) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const activities = await Activity.find({ boardId })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .populate('user', 'username');

        res.json(activities);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
