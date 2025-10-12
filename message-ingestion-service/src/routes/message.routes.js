const { Router } = require('express');
const { createMessage } = require('../controllers/message.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = Router();

router.post('/messages', authenticateToken, createMessage);

module.exports = router;