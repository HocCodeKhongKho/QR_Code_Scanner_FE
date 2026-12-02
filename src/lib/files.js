import { Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as MediaLibrary from 'expo-media-library/legacy';
import { renderToBase64 } from './exporter';
import { describe } from './codec';

// expo-file-system đổi API theo phiên bản SDK nên thử lần lượt các kiểu.
let FS = null;
try { FS = require('expo-file-system/legacy'); } catch (e) { FS = null; }
if (!FS || !FS.writeAsStringAsync) { try { FS = require('expo-file-system'); } catch (e) { FS = null; } }

export async function writeBase64(name, b64) {
  if (FS && FS.writeAsStringAsync && FS.cacheDirectory) {
    const uri = FS.cacheDirectory + name;
    await FS.writeAsStringAsync(uri, b64, { encoding: 'base64' });
    return uri;
  }
  const { File, Paths } = FS; // API mới (SDK 54+)
  const f = new File(Paths.cache, name);
  if (f.exists) f.delete();
  f.create();
  f.write(b64, { encoding: 'base64' });
  return f.uri;
}
const fileName = (item, ext) => `${item.type}-${item.id}.${ext}`;
export async function imageFile(item) { return writeBase64(fileName(item, 'png'), await renderToBase64(item)); }

export async function shareFile(uri, mimeType) {
  if (!(await Sharing.isAvailableAsync())) { Alert.alert('Not supported', 'Sharing is not available on this device.'); return; }
  await Sharing.shareAsync(uri, { mimeType });
}
// Lưu vào thư viện ảnh; nếu không được cấp quyền thì mở bảng chia sẻ.
export async function saveToGallery(uris) {
  try {
    const p = await MediaLibrary.requestPermissionsAsync(true);
    if (!p.granted) throw new Error('denied');
    for (const u of uris) await MediaLibrary.saveToLibraryAsync(u);
    Alert.alert('Saved', uris.length > 1 ? `${uris.length} images saved to your gallery.` : 'Image saved to your gallery.');
    return true;
  } catch (e) {
    if (uris.length === 1) { await shareFile(uris[0], 'image/png'); return true; }
    Alert.alert('Cannot save', 'Please allow access to your photos, or use Export PDF.');
    return false;
  }
}
export async function exportImages(items) {
  const uris = []; for (const it of items) uris.push(await imageFile(it));
  if (uris.length === 1) await shareFile(uris[0], 'image/png'); else await saveToGallery(uris);
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export async function exportPdf(items) {
  let body = '';
  for (const it of items) {
    const b64 = await renderToBase64(it); const d = describe(it);
    body += `<div style="page-break-inside:avoid;margin:0 0 28px;text-align:center"><h3 style="margin:0 0 4px;font-family:sans-serif">${esc(d.title)}</h3><p style="margin:0 0 10px;color:#555;font-family:sans-serif;word-break:break-all">${esc(d.sub)}</p><img style="width:240px" src="data:image/png;base64,${b64}"/></div>`;
  }
  const { uri } = await Print.printToFileAsync({ html: `<html><body style="padding:24px">${body}</body></html>` });
  await shareFile(uri, 'application/pdf');
}
