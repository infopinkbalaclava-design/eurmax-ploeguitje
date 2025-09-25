import React, { useState } from 'react';
import { storage, database } from '../firebase';
import { ref as sRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { ref as dbRef, set as dbSet } from 'firebase/database';

export default function AvatarUploader({ userName, onUploaded }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [ok, setOk] = useState(false);

  const onChange = (e) => {
    setError('');
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    // Basic validation
    if (!/^image\//.test(f.type)) { setError('Kies een afbeelding.'); return; }
    if (f.size > 2 * 1024 * 1024) { setError('Maximaal 2MB.'); return; }
    setFile(f);
  };

  const onUpload = async () => {
    if (!file || !userName) return;
    try {
      setBusy(true); setError(''); setOk(false); setProgress(0);
      const key = `avatars/${encodeURIComponent(userName)}/${Date.now()}_${file.name}`;
      const ref = sRef(storage, key);
      const task = uploadBytesResumable(ref, file, { contentType: file.type });
      await new Promise((resolve, reject) => {
        task.on('state_changed', snap => {
          if (!snap.totalBytes) return;
          const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
          setProgress(pct);
        }, reject, resolve);
      });
      const url = await getDownloadURL(ref);
      // Save immediately to RTDB so everyone sees it live
      try { await dbSet(dbRef(database, `users/${userName}/avatarUrl`), url); } catch { /* ignore */ }
      onUploaded && onUploaded(url);
      setFile(null);
      setOk(true);
    } catch {
      setError('Upload mislukt. Probeer opnieuw.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <input type="file" accept="image/*" onChange={onChange} />
      <button className="btn" disabled={!file || busy} onClick={onUpload}>{busy ? 'Uploaden…' : 'Upload'}</button>
      {busy && (
        <div style={{ width: 160, height: 8, background: '#eee', borderRadius: 6, overflow: 'hidden' }} aria-label={`Voortgang ${progress}%`}>
          <div style={{ width: `${progress}%`, height: '100%', background: '#00826e', transition: 'width .2s' }} />
        </div>
      )}
      {ok && !busy && <span style={{ color: '#2e7d32', fontSize: 12 }}>✔ Gelukt</span>}
      {error && <span style={{ color: '#d32f2f', fontSize: 12 }}>{error}</span>}
    </div>
  );
}
