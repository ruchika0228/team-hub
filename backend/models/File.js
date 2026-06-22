const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['unassigned', 'assigned', 'pending', 'completed'], default: 'unassigned' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('File', FileSchema);
