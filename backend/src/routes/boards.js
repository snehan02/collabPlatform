const express = require('express');
const router = express.Router();
const boardController = require('../controllers/boardController');
const auth = require('../middleware/auth');

router.post('/', auth, boardController.createBoard);
router.get('/', auth, boardController.getBoards);
router.get('/:id', auth, boardController.getBoard);
router.delete('/:id', auth, boardController.deleteBoard);

module.exports = router;
