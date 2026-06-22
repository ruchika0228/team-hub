import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import FileViewModal from '../components/FileViewModal';
import { getProject } from '../services/projectService';
import { getProjectFiles, uploadFile, assignUser, getAllUsers, updateFileStatus } from '../services/fileService';
import { useAuth } from '../context/AuthContext';

function fileIcon(name = '') {
  const ext = name.split('.').pop().toLowerCase();
  const map = { pdf:'📄', doc:'📝', docx:'📝', xls:'📊', xlsx:'📊',
    csv:'📊', jpg:'🖼️', jpeg:'🖼️', png:'🖼️', gif:'🖼️', webp:'🖼️', svg:'🖼️',
    mp4:'🎬', mov:'🎬', zip:'🗜️', rar:'🗜️', txt:'📃', md:'📃',
    js:'📃', jsx:'📃', ts:'📃', tsx:'📃', json:'📃', py:'📃' };
  return map[ext] || '📁';
}

const STATUS_LABEL = { unassigned: 'Unassigned', assigned: 'Assigned', pending: 'Pending', completed: 'Completed' };

export default function ProjectDetails() {
  const { id }   = useParams();
  const { user } = useAuth();

  const [project, setProject]         = useState(null);
  const [files, setFiles]             = useState([]);
  const [users, setUsers]             = useState([]);
  const [showUpload, setShowUpload]   = useState(false);
  const [viewFile, setViewFile]       = useState(null);
  const [form, setForm]               = useState({ title: '', file: null });
  const [uploading, setUploading]     = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadOk, setUploadOk]       = useState('');

  // Per-file assign dropdown selection and loading state
  const [assignSelects, setAssignSelects] = useState({});
  const [assigning, setAssigning]         = useState({});

  const fetchAll = useCallback(async () => {
    try {
      const [p, f, u] = await Promise.all([getProject(id), getProjectFiles(id), getAllUsers()]);
      setProject(p.data);
      setFiles(f.data);
      setUsers(u.data);
    } catch {}
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const resetForm = () => {
    setForm({ title: '', file: null });
    setUploadError(''); setUploadOk('');
    const el = document.getElementById('file-input');
    if (el) el.value = '';
  };

  const toggleUpload = () => { setShowUpload(v => !v); resetForm(); };

  const handleUpload = async e => {
    e.preventDefault();
    if (!form.file) return setUploadError('Please select a file.');
    setUploading(true); setUploadError(''); setUploadOk('');

    const fd = new FormData();
    fd.append('title',     form.title);
    fd.append('projectId', id);
    fd.append('file',      form.file);

    try {
      const res = await uploadFile(fd);
      setFiles(prev => [res.data, ...prev]);
      setUploadOk('File uploaded successfully!');
      resetForm();
      setShowUpload(false);
      setTimeout(() => setUploadOk(''), 4000);
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed.');
    } finally { setUploading(false); }
  };

  const handleAssign = async fileId => {
    const userId = assignSelects[fileId];
    if (!userId) return;

    setAssigning(prev => ({ ...prev, [fileId]: true }));
    try {
      const res = await assignUser(fileId, userId);
      setFiles(prev => prev.map(f => f._id === fileId ? res.data : f));
      setAssignSelects(prev => { const n = { ...prev }; delete n[fileId]; return n; });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign user. Please try again.');
    } finally {
      setAssigning(prev => ({ ...prev, [fileId]: false }));
    }
  };

  const handleComplete = async fileId => {
    try {
      await updateFileStatus(fileId, 'completed');
      setFiles(prev => prev.map(f => f._id === fileId ? { ...f, status: 'completed' } : f));
    } catch { alert('Failed to update status.'); }
  };

  const unassigned = files.filter(f => f.status === 'unassigned').length;
  const assigned   = files.filter(f => f.status === 'assigned' || f.status === 'pending').length;
  const completed  = files.filter(f => f.status === 'completed').length;

  return (
    <div className="page">
      <Navbar />
      <div className="container">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Dashboard</Link>
          <span className="breadcrumb-sep">›</span>
          <span>{project?.title || '…'}</span>
        </div>

        {/* Project header */}
        {project && (
          <div className="project-detail-header">
            <div>
              <p className="project-detail-title">{project.title}</p>
              {project.description && (
                <p className="project-detail-desc">{project.description}</p>
              )}
              <div className="project-detail-meta">
                <span>👤 Owner: <strong>{project.createdBy?.name}</strong></span>
                <span>📅 {new Date(project.createdAt).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</span>
                <span>📂 {files.length} file{files.length !== 1 ? 's' : ''}</span>
                {unassigned > 0 && <span style={{color:'var(--text-muted)'}}>⬜ {unassigned} unassigned</span>}
                {assigned   > 0 && <span style={{color:'#2563eb'}}>🔵 {assigned} assigned</span>}
                {completed  > 0 && <span style={{color:'var(--success-dark)'}}>✅ {completed} done</span>}
              </div>
            </div>
            <button
              className={`btn ${showUpload ? 'btn-outline' : 'btn-primary'}`}
              onClick={toggleUpload}
            >
              {showUpload ? '✕ Cancel' : '+ Upload File'}
            </button>
          </div>
        )}

        {/* Banners */}
        {uploadOk    && <div className="alert alert-success">✓ {uploadOk}</div>}
        {uploadError && <div className="alert alert-error">⚠ {uploadError}</div>}

        {/* Upload panel — simplified */}
        {showUpload && (
          <div className="upload-panel">
            <p className="upload-panel-title">📤 Upload File</p>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label className="form-label">File *</label>
                <input
                  id="file-input"
                  className="form-control"
                  type="file"
                  onChange={e => {
                    const f = e.target.files[0];
                    setForm(prev => ({
                      ...prev,
                      file: f,
                      title: prev.title || (f ? f.name : '')
                    }));
                  }}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Title <span style={{fontWeight:400,color:'var(--text-muted)'}}>(optional — auto-filled from file name)</span></label>
                <input
                  className="form-control"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Design Mockup v2"
                />
              </div>
              <div style={{display:'flex', gap:10}}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading…' : '📤 Upload'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={toggleUpload}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Files list */}
        <div className="section">
          <div className="section-header">
            <div className="section-title">
              Files &amp; Tasks
              <span className="section-count">{files.length}</span>
            </div>
          </div>

          {files.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📂</div>
              <p className="empty-title">No files yet</p>
              <p className="empty-sub">Upload the first file to get started.</p>
            </div>
          ) : (
            <div className="file-list">
              {files.map(f => {
                const isAssignee = f.assignedTo && f.assignedTo._id === user?.id;
                const canComplete = (f.status === 'assigned' || f.status === 'pending') && isAssignee;
                const pickedUserId = assignSelects[f._id] || '';

                return (
                  <div key={f._id} className="file-card">
                    <div className="file-icon-wrap">{fileIcon(f.originalName)}</div>

                    <div className="file-info">
                      <p className="file-title">{f.title}</p>
                      <div className="file-meta">
                        <span>👤 <strong>{f.assignedTo ? f.assignedTo.name : 'Unassigned'}</strong></span>
                        <span>📤 {f.uploadedBy?.name}</span>
                        <span>📎 {f.originalName}</span>
                        <span>📅 {new Date(f.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="file-actions">
                      <span className={`badge badge-${f.status}`}>
                        {STATUS_LABEL[f.status] || f.status}
                      </span>
                      <button className="btn btn-outline btn-sm" onClick={() => setViewFile(f)}>
                        👁 View
                      </button>
                      <a
                        href={`/uploads/${f.storedName}`}
                        download={f.originalName}
                        className="btn btn-outline btn-sm"
                      >
                        ⬇ Download
                      </a>
                      {canComplete && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleComplete(f._id)}
                        >
                          ✓ Complete
                        </button>
                      )}
                    </div>

                    {/* Assign bar — hidden for completed files */}
                    {f.status !== 'completed' && (
                      <div className="file-assign-bar">
                        <span className="file-assign-label">
                          {f.assignedTo ? `Reassign (${f.assignedTo.name}):` : 'Assign to:'}
                        </span>
                        <select
                          className="form-control file-assign-select"
                          value={pickedUserId}
                          onChange={e => setAssignSelects(prev => ({ ...prev, [f._id]: e.target.value }))}
                        >
                          <option value="">— Select user —</option>
                          {users.map(u => (
                            <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                          ))}
                        </select>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={!pickedUserId || !!assigning[f._id]}
                          onClick={() => handleAssign(f._id)}
                        >
                          {assigning[f._id] ? 'Assigning…' : 'Assign'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {viewFile && <FileViewModal file={viewFile} onClose={() => setViewFile(null)} />}
    </div>
  );
}
