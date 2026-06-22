import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import FileViewModal from '../components/FileViewModal';
import { getUserProjects, createProject } from '../services/projectService';
import { getAssignedFiles, updateFileStatus } from '../services/fileService';

function fileIcon(name = '') {
  const ext = name.split('.').pop().toLowerCase();
  const map = { pdf:'📄', doc:'📝', docx:'📝', xls:'📊', xlsx:'📊',
    csv:'📊', jpg:'🖼️', jpeg:'🖼️', png:'🖼️', gif:'🖼️',
    mp4:'🎬', zip:'🗜️', rar:'🗜️', txt:'📃', md:'📃', js:'📃', ts:'📃' };
  return map[ext] || '📁';
}

export default function Dashboard() {
  const [projects, setProjects]         = useState([]);
  const [assignedFiles, setAssigned]    = useState([]);
  const [showModal, setShowModal]       = useState(false);
  const [viewFile, setViewFile]         = useState(null);
  const [form, setForm]                 = useState({ title: '', description: '' });
  const [creating, setCreating]         = useState(false);
  const [createError, setCreateError]   = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [p, f] = await Promise.all([getUserProjects(), getAssignedFiles()]);
      setProjects(p.data);
      setAssigned(f.data);
    } catch {}
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openModal = () => { setForm({ title:'', description:'' }); setCreateError(''); setShowModal(true); };

  const handleCreate = async e => {
    e.preventDefault();
    setCreating(true); setCreateError('');
    try { await createProject(form); setShowModal(false); fetchAll(); }
    catch (err) { setCreateError(err.response?.data?.message || 'Failed to create project'); }
    finally { setCreating(false); }
  };

  const handleComplete = async id => {
    try {
      await updateFileStatus(id, 'completed');
      setAssigned(prev => prev.map(f => f._id === id ? { ...f, status:'completed' } : f));
    } catch { alert('Failed to update status.'); }
  };

  const completed = assignedFiles.filter(f => f.status === 'completed').length;

  return (
    <div className="page">
      <Navbar />
      <div className="container">

        {/* Page header */}
        <div className="page-header">
          <div>
            <h1>Dashboard</h1>
            <p className="page-header-sub">Manage projects and track your assigned tasks</p>
          </div>
          <button className="btn btn-primary" onClick={openModal}>+ New Project</button>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon stat-icon-purple">📁</div>
            <div className="stat-info">
              <div className="stat-value">{projects.length}</div>
              <div className="stat-label">Projects Created</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-blue">📋</div>
            <div className="stat-info">
              <div className="stat-value">{assignedFiles.length}</div>
              <div className="stat-label">Tasks Assigned</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-green">✅</div>
            <div className="stat-info">
              <div className="stat-value">{completed}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        </div>

        {/* My Projects */}
        <div className="section">
          <div className="section-header">
            <div className="section-title">
              My Projects
              <span className="section-count">{projects.length}</span>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📁</div>
              <p className="empty-title">No projects yet</p>
              <p className="empty-sub">Click "New Project" to create your first one.</p>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map(p => (
                <Link to={`/projects/${p._id}`} key={p._id} className="project-card">
                  <div className="project-card-top" />
                  <div className="project-card-body">
                    <p className="project-card-title">{p.title}</p>
                    <p className="project-card-desc">{p.description || 'No description provided.'}</p>
                  </div>
                  <div className="project-card-footer">
                    <span className="project-card-date">
                      {new Date(p.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                    </span>
                    <span className="project-card-arrow">→</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Assigned Tasks */}
        <div className="section">
          <div className="section-header">
            <div className="section-title">
              Assigned to Me
              <span className="section-count">{assignedFiles.length}</span>
            </div>
          </div>

          {assignedFiles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📬</div>
              <p className="empty-title">No tasks assigned yet</p>
              <p className="empty-sub">When someone assigns a file to you, it will appear here.</p>
            </div>
          ) : (
            <div className="task-list">
              {assignedFiles.map(f => (
                <div key={f._id} className="task-card">
                  <div className="task-file-icon">{fileIcon(f.originalName)}</div>

                  <div className="task-info">
                    <p className="task-title">{f.title}</p>
                    <div className="task-meta">
                      <span>📁 {f.projectId?.title || 'Unknown project'}</span>
                      <span>👤 {f.uploadedBy?.name}</span>
                      <span>📎 {f.originalName}</span>
                    </div>
                  </div>

                  <div className="task-actions">
                    <span className={`badge badge-${f.status}`}>
                      {{ unassigned:'Unassigned', assigned:'Assigned', pending:'Pending', completed:'Completed' }[f.status] || f.status}
                    </span>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => setViewFile(f)}
                    >
                      👁 View
                    </button>
                    <a
                      href={`/uploads/${f.storedName}`}
                      download={f.originalName}
                      className="btn btn-outline btn-sm"
                    >
                      ⬇ Download
                    </a>
                    {(f.status === 'assigned' || f.status === 'pending') && (
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleComplete(f._id)}
                      >
                        ✓ Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Create Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <p className="modal-title">Create New Project</p>
            {createError && <div className="alert alert-error">{createError}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Project Title *</label>
                <input
                  className="form-control"
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  required placeholder="e.g. Website Redesign"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="What is this project about?"
                  rows={3}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating…' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* File Viewer */}
      {viewFile && <FileViewModal file={viewFile} onClose={() => setViewFile(null)} />}
    </div>
  );
}
