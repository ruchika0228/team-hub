const express = require('express');
const router = express.Router();
const { createProject, getUserProjects, getProject } = require('../controllers/projectController');
const auth = require('../middleware/auth');

router.post('/', auth, createProject);
router.get('/', auth, getUserProjects);
router.get('/:id', auth, getProject);

module.exports = router;
