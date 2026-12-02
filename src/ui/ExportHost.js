import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import CodeView from './CodeView';
import { registerHost } from '../lib/exporter';

// Vẽ mã ngoài màn hình để chụp thành ảnh PNG (base64). Đặt một lần ở App.js.
export default function ExportHost() {
  const [job, setJob] = useState(null);
  const queue = useRef([]); const busy = useRef(false); const counter = useRef(0);
  const next = () => {
    const j = queue.current.shift();
    if (!j) { busy.current = false; setJob(null); return; }
    busy.current = true; setJob(j);
  };
  useEffect(() => registerHost((item, resolve, reject) => {
    queue.current.push({ item, resolve, reject, n: ++counter.current, done: false });
    if (!busy.current) next();
  }), []);
  const onRef = (j) => (ref) => {
    if (!ref || !ref.toDataURL || j.done) return;
    j.done = true;
    setTimeout(() => {
      try { ref.toDataURL((b64) => { j.resolve(b64); next(); }); } catch (e) { j.reject(e); next(); }
    }, 80);
  };
  if (!job) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: -5000, top: 0, opacity: 0 }}>
      <CodeView key={job.n} item={job.item} size={600} getRef={onRef(job)} />
    </View>
  );
}
