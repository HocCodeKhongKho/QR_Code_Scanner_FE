import React, { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT_COLORS, DARK_COLORS } from '../ui/tokens';

// Lưu cục bộ trên máy bằng AsyncStorage (JSON). Muốn chuyển sang SQLite thì chỉ sửa file này.
const K = { history: 'qr.history', created: 'qr.created', settings: 'qr.settings' };
export const DEFAULT_SETTINGS = { vibration: true, sound: true, saveHistory: true, appearance: 'system', fg: '#000000', bg: '#FFFFFF' };
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const useTheme = () => {
  const { theme } = useApp() || {};
  return theme || LIGHT_COLORS;
};

const load = async (key, fallback) => { try { const v = await AsyncStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } };
const save = (key, v) => AsyncStorage.setItem(key, JSON.stringify(v)).catch(() => {});

export function AppStoreProvider({ children }) {
  const sysScheme = useColorScheme();
  const [history, setHistory] = useState([]);   // mã đã quét (tab Scanned)
  const [created, setCreated] = useState([]);   // mã đã tạo (tab Created)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const settingsRef = useRef(settings); settingsRef.current = settings;

  const isDark = useMemo(() => {
    if (settings.appearance === 'dark') return true;
    if (settings.appearance === 'light') return false;
    return sysScheme === 'dark';
  }, [settings.appearance, sysScheme]);

  const theme = useMemo(() => (isDark ? DARK_COLORS : LIGHT_COLORS), [isDark]);

  useEffect(() => {
    (async () => {
      setHistory(await load(K.history, []));
      setCreated(await load(K.created, []));
      setSettings({ ...DEFAULT_SETTINGS, ...(await load(K.settings, {})) });
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (ready) save(K.history, history); }, [history, ready]);
  useEffect(() => { if (ready) save(K.created, created); }, [created, ready]);
  useEffect(() => { if (ready) save(K.settings, settings); }, [settings, ready]);

  // Chỉ lưu khi bật Save to History. Trả về true nếu đã lưu.
  const addScans = useCallback((items) => {
    if (!settingsRef.current.saveHistory || !items.length) return false;
    setHistory((h) => [...items, ...h]);
    return true;
  }, []);
  const addScan = useCallback((item) => addScans([item]), [addScans]);
  const addCreated = useCallback((item) => { setCreated((c) => [item, ...c]); }, []);
  const removeItems = useCallback((ids) => {
    const s = new Set(ids);
    setHistory((h) => h.filter((i) => !s.has(i.id)));
    setCreated((c) => c.filter((i) => !s.has(i.id)));
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const clearCreated = useCallback(() => setCreated([]), []);
  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), []);

  const value = useMemo(() => ({ ready, history, created, settings, theme, isDark, addScan, addScans, addCreated, removeItems, clearHistory, clearCreated, updateSettings }),
    [ready, history, created, settings, theme, isDark, addScan, addScans, addCreated, removeItems, clearHistory, clearCreated, updateSettings]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
