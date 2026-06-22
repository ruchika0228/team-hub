import React, { useState, useEffect, useCallback } from 'react';

const IMAGE_EXTS = new Set(['jpg','jpeg','png','gif','webp','svg','bmp']);
const TEXT_EXTS  = new Set(['txt','md','json','js','jsx','ts','tsx','css','html','xml','csv','log','py','sh','yaml','yml','env','ini','conf']);

function getIcon(ext) {
  if (IMAGE_EXTS.has(ext)) return '🖼️';
  if (ext === 'pdf')        return '📄';
  if (['doc','docx'].includes(ext)) return '📝';
  if (['xls','xlsx','csv'].includes(ext)) return '📊';
  if (['zip','rar','7z'].includes(ext)) return '🗜️';
  if (['mp4','mov','avi'].includes(ext)) return '🎬';
  if (['mp3','wav'].includes(ext)) return '🎵';
  if (TEXT_EXTS.has(ext))  return '📃';
  return '📁';
}

export default function FileViewModal({ file, onClose }) {
  const [text, setText]           = useState('');
  const [status, setStatus]       = useState('idle');

  const ext = (file.originalName || '').split('.').pop().toLowerCase();
  const url = `/uploads/${file.storedName}`;
  const isPdf   = ext === 'pdf';
  const isImage = IMAGE_EXTS.has(ext);
  const isText  = TEXT_EXTS.has(ext);

  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close]);

  useEffect(() => {
    if (isPdf) {
      window.open(url, '_blank', 'noopener,noreferrer');
      close();
      return;
    }
    if (isText) {
      setStatus('loading');
      fetch(url)
        .then(r => { if (!r.ok) throw new Error(); return r.text(); })
        .then(t  => { setText(t); setStatus('done'); })
        .catch(() => setStatus('error'));
    }
  }, [url, isPdf, isText, close]);

  if (isPdf) return null;

  return (
    <div className="vm-overlay" onClick={close}>
      <div className="vm-box" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="vm-head">
          <div className="vm-head-left">
            <span className="vm-head-icon">{getIcon(ext)}</span>
            <div>
              <p className="vm-head-title">{file.title}</p>
              <p className="vm-head-name">{file.originalName}</p>
            </div>
          </div>
          <div className="vm-head-right">
            <a href={url} download={file.originalName} className="btn btn-outline btn-sm">
              ⬇ Download
            </a>
            {(isImage || isText) && (
              <a href={url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                ↗ New tab
              </a>
            )}
            <button className="vm-close" onClick={close}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div className="vm-body">
          {isImage && (
            <div className="vm-img-wrap">
              <img src={url} alt={file.title} className="vm-img" />
            </div>
          )}

          {isText && status === 'loading' && (
            <div className="vm-center">
              <div className="spin"></div>
              <p style={{marginTop:12,color:'var(--text-muted)'}}>Loading preview…</p>
            </div>
          )}
          {isText && status === 'done' && (
            <pre className="vm-code">{text}</pre>
          )}
          {isText && status === 'error' && (
            <div className="vm-center">
              <p style={{color:'var(--danger)'}}>⚠ Failed to load file content.</p>
            </div>
          )}

          {!isImage && !isText && (
            <div className="vm-center">
              <span style={{fontSize:64}}>{getIcon(ext)}</span>
              <p style={{margin:'16px 0 8px',fontWeight:600}}>No preview available</p>
              <p style={{color:'var(--text-muted)',marginBottom:24}}>
                .{ext} files cannot be previewed in the browser.
              </p>
              <a href={url} target="_blank" rel="noreferrer" className="btn btn-primary">
                Open in New Tab
              </a>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
