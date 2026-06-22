const express = require('express');
const router = express.Router();
const {
  uploadFile,
  getProjectFiles,
  getAssignedFiles,
  assignUser,
  updateFileStatus,
  getAllUsers
} = require('../controllers/fileController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/users', auth, getAllUsers);
router.get('/assigned', auth, getAssignedFiles);
router.get('/project/:projectId', auth, getProjectFiles);
router.post('/upload', auth, upload.single('file'), uploadFile);
router.put('/:id/assign-user', auth, assignUser);
router.put('/:id/status', auth, updateFileStatus);

module.exports = router;
