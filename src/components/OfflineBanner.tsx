import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

/** Tells people when they are offline, and quietly goes away when the connection returns. */
export const OfflineBanner: React.FC = () => {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (online) return null;
  return <div className="m-offline" role="status"><WifiOff size={16} aria-hidden="true" />You are offline. Some things may not load.</div>;
};
