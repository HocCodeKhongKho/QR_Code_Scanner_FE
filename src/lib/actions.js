import { Alert } from 'react-native';
import { useApp } from '../store/AppStore';
import { exportImages, exportPdf } from './files';

// Hành động dùng chung cho History / Search / Result.
export function useItemActions() {
  const app = useApp();
  const guard = (fn) => async (items) => { try { await fn(items); } catch (e) { Alert.alert('Error', 'Could not export. Please try again.'); } };
  return {
    exportImage: guard(exportImages),
    exportPdf: guard(exportPdf),
    remove: (items) => app.removeItems(items.map((i) => i.id)), // Không có hộp xác nhận ở History (theo đặc tả)
  };
}
