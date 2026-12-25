import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { apiClient, VITE_API_BASE_URL } from '../api/client';

/** Tells people on an older APK that a newer one is available. */
export const UpdatePrompt = () => {
  const [version, setVersion] = useState('');

  useEffect(() => {
    if ((import.meta as any).env.MODE === 'play') return; // Google Play handles its own updates
    if (Capacitor.getPlatform() !== 'android') return;
    Promise.all([App.getInfo(), apiClient.get('/app/latest')])
      .then(([info, { data }]) => { if (data?.versionCode > Number(info.build)) setVersion(data.versionName); })
      .catch(() => { /* offline or nothing published: stay quiet */ });
  }, []);

  if (!version) return null;
  return (
    <div role="status" style={{ position: 'fixed', zIndex: 1000, left: 12, right: 12, bottom: 'calc(88px + env(safe-area-inset-bottom, 0px))', display: 'flex', gap: 12, alignItems: 'center', padding: 14, borderRadius: 14, background: '#1c1917', color: '#fff' }}>
      <span style={{ flex: 1 }}>Version {version} is available</span>
      <button type="button" style={{ minHeight: 44, color: '#fff' }} onClick={() => setVersion('')}>Later</button>
      <button type="button" style={{ minHeight: 44, color: '#6ee7b7', fontWeight: 700 }} onClick={() => window.open(`${VITE_API_BASE_URL}/app/download`, '_system')}>Update</button>
    </div>
  );
};
