const express = require('express');
const { sendEvent } = require('../controllers/analyticsController');

const router = express.Router();

router.post('/event', sendEvent);

module.exports = router;
