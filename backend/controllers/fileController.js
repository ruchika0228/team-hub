const File = require('../models/File');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const User = require('../models/User');

exports.uploadFile = async (req, res) => {
  try {
    const uploaded = req.files || [];
    if (uploaded.length === 0) return res.status(400).json({ message: 'No file uploaded' });

    const { title, projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({ message: 'projectId is required' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // A custom title only makes sense for a single file; with multiple files
    // each record falls back to its own original file name.
    const useCustomTitle = uploaded.length === 1 && title && title.trim();

    const created = await File.insertMany(
      uploaded.map(f => ({
        title: useCustomTitle ? title.trim() : f.originalname,
        originalName: f.originalname,
        storedName: f.filename,
        projectId,
        assignedTo: null,
        uploadedBy: req.user.id,
        status: 'unassigned'
      }))
    );

    const populated = await File.find({ _id: { $in: created.map(d => d._id) } })
      .populate('assignedTo', 'name email')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProjectFiles = async (req, res) => {
  try {
    const files = await File.find({ projectId: req.params.projectId })
      .populate('assignedTo', 'name email')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAssignedFiles = async (req, res) => {
  try {
    const files = await File.find({ assignedTo: req.user.id })
      .populate('projectId', 'title description')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.assignUser = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (assignedTo) {
      const targetUser = await User.findById(assignedTo);
      if (!targetUser) return res.status(404).json({ message: 'User not found' });
    }

    file.assignedTo = assignedTo || null;
    file.status = assignedTo ? 'assigned' : 'unassigned';
    await file.save();

    if (assignedTo) {
      const [project, assigner] = await Promise.all([
        Project.findById(file.projectId),
        User.findById(req.user.id)
      ]);
      if (project) {
        await Notification.create({
          message: `${assigner.name} assigned "${file.title}" to you in project "${project.title}"`,
          user: assignedTo
        });
      }
    }

    const updated = await File.findById(file._id)
      .populate('assignedTo', 'name email')
      .populate('uploadedBy', 'name email');

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateFileStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (String(file.assignedTo) !== req.user.id) {
      return res.status(403).json({ message: 'Only the assigned user can update this status' });
    }

    file.status = status;
    await file.save();

    if (status === 'completed') {
      const [project, assignedUser] = await Promise.all([
        Project.findById(file.projectId),
        User.findById(req.user.id)
      ]);
      if (project) {
        await Notification.create({
          message: `${assignedUser.name} marked "${file.title}" as completed in project "${project.title}"`,
          user: project.createdBy
        });
      }
    }

    const updated = await File.findById(file._id)
      .populate('assignedTo', 'name email')
      .populate('uploadedBy', 'name email');

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('name email').sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
