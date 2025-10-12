const { Router } = require('express');
const { createMessage } = require('../controllers/message.controller');

const router = Router();

router.post('/messages', createMessage);

module.exports = router;