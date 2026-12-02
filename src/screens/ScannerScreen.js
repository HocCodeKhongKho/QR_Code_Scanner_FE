import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, TextInput, Vibration, Platform, KeyboardAvoidingView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as base64js from 'base64-js';
import jsQR from 'jsqr';
import jpeg from 'jpeg-js';
import UPNG from 'upng-js';
import {
  MultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
  RGBLuminanceSource,
  BinaryBitmap,
  HybridBinarizer,
  GlobalHistogramBinarizer,
} from '@zxing/library';
import { C } from '../ui/tokens';
import { useS, Overlay, AlertCard } from '../ui/kit';
import { FlashIcon, WriteIcon } from '../ui/icons';
import { itemFromScan, makeBarcodeItem, barcodeFormatForLength } from '../lib/codec';
import { lookupProduct } from '../lib/product';
import { useApp } from '../store/AppStore';

let LegacyFS = null;
try { LegacyFS = require('expo-file-system/legacy'); } catch (e) { LegacyFS = null; }
if (!LegacyFS || !LegacyFS.readAsStringAsync) {
  try { LegacyFS = require('expo-file-system'); } catch (e) { LegacyFS = null; }
}

const TYPES = ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e'];
const ZOOMS = [['0.5x', 0], ['1x', 0], ['2x', 0.15], ['3x', 0.3]]; // zoom của expo-camera là 0–1, giá trị này chỉ gần đúng

export default function ScannerScreen({ navigation }) {
  const insets = useSafeAreaInsets(); const s = useS();
  const app = useApp();
  const focused = useIsFocused();
  const [perm, requestPerm] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [verify, setVerify] = useState(false);
  const [popup, setPopup] = useState(null); // 'info' | 'warning' | 'write'
  const [multi, setMulti] = useState(false);
  const [session, setSession] = useState([]);
  const [zoomKey, setZoomKey] = useState('1x');
  const [code, setCode] = useState('');
  const lock = useRef(false); const last = useRef({ data: '', t: 0 });

  useEffect(() => { if (focused) lock.current = false; else setTorch(false); }, [focused]);
  useFocusEffect(useCallback(() => { lock.current = false; }, []));

  const feedback = () => { if (app.settings.vibration) Vibration.vibrate(60); };

  // Xử lý một mã đã nhận diện.
  const handleItem = (item, fromCamera) => {
    if (!item) return;
    if (multi && fromCamera) {
      const now = Date.now();
      if (last.current.data === item.value && now - last.current.t < 2000) return; // tránh đọc lặp liên tục một mã
      last.current = { data: item.value, t: now };
      feedback(); setSession((x) => [item, ...x]);
      return;
    }
    if (lock.current) return;
    lock.current = true; feedback();
    if (verify && item.type === 'barcode') {
      const p = lookupProduct(item.fields?.number || item.value);
      if (p) { navigation.navigate('Product', { product: p }); return; } // Hiển thị Product Verification: không lưu lịch sử
    }
    app.addScan(item);
    navigation.navigate('Result', { item });
  };
  const onScanned = ({ type, data }) => { if (popup) return; handleItem(itemFromScan(type, data, Platform.OS), true); };

  const decodeFromImage = async (asset) => {
    try {
      let b64 = asset.base64;
      if (!b64 && LegacyFS && LegacyFS.readAsStringAsync) {
        b64 = await LegacyFS.readAsStringAsync(asset.uri, { encoding: 'base64' });
      }
      if (!b64) return null;

      const rawBytes = base64js.toByteArray(b64);
      let rgbaData = null;
      let imgWidth = 0;
      let imgHeight = 0;

      // Nhận diện file PNG (magic bytes: 0x89, 'P', 'N', 'G')
      if (rawBytes.length > 8 && rawBytes[0] === 0x89 && rawBytes[1] === 0x50 && rawBytes[2] === 0x4E && rawBytes[3] === 0x47) {
        const img = UPNG.decode(rawBytes.buffer);
        const rgbaArr = UPNG.toRGBA8(img);
        if (rgbaArr && rgbaArr[0]) {
          rgbaData = new Uint8Array(rgbaArr[0]);
          imgWidth = img.width;
          imgHeight = img.height;
        }
      } else {
        // Mặc định giải mã JPEG
        const decoded = jpeg.decode(rawBytes, { useTArray: true });
        rgbaData = decoded.data;
        imgWidth = decoded.width;
        imgHeight = decoded.height;
      }

      if (!rgbaData || imgWidth <= 0 || imgHeight <= 0) return null;

      // 1. Thử quét bằng jsQR trước với ảnh gốc
      try {
        const qrCode = jsQR(new Uint8ClampedArray(rgbaData), imgWidth, imgHeight);
        if (qrCode && qrCode.data) {
          return itemFromScan('qr', qrCode.data, Platform.OS);
        }
      } catch (e) {}

      // Chuẩn bị reader ZXing với cấu hình tối đa
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.ITF,
        BarcodeFormat.CODABAR,
        BarcodeFormat.QR_CODE,
      ]);
      hints.set(DecodeHintType.TRY_HARDER, true);

      const reader = new MultiFormatReader();
      reader.setHints(hints);

      const runZxing = (int32Pixels, w, h) => {
        // Thử lần lượt HybridBinarizer (tốt cho bóng mờ, nền phức tạp) và GlobalHistogramBinarizer (rất mạnh cho 1D barcode)
        const binarizers = [HybridBinarizer, GlobalHistogramBinarizer];
        for (const BinarizerCls of binarizers) {
          try {
            const source = new RGBLuminanceSource(int32Pixels, w, h);
            const bitmap = new BinaryBitmap(new BinarizerCls(source));
            const res = reader.decode(bitmap);
            if (res && res.getText()) {
              const rawText = res.getText();
              const zFmt = res.getBarcodeFormat();
              let appType = 'barcode';
              if (zFmt === BarcodeFormat.QR_CODE) appType = 'qr';
              else if (zFmt === BarcodeFormat.EAN_13) appType = 'ean13';
              else if (zFmt === BarcodeFormat.EAN_8) appType = 'ean8';
              else if (zFmt === BarcodeFormat.UPC_A) appType = 'upc_a';
              else if (zFmt === BarcodeFormat.UPC_E) appType = 'upc_e';
              else if (zFmt === BarcodeFormat.CODE_128) appType = 'code128';
              else if (zFmt === BarcodeFormat.CODE_39) appType = 'code39';
              else if (zFmt === BarcodeFormat.ITF) appType = 'itf';
              return itemFromScan(appType, rawText, Platform.OS);
            }
          } catch (e) {}
        }
        return null;
      };

      const rotate90 = (pixels, w, h) => {
        const rot = new Int32Array(w * h);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            rot[x * h + (h - 1 - y)] = pixels[y * w + x];
          }
        }
        return { pixels: rot, width: h, height: w };
      };

      // Scale ảnh xuống tối đa 1200px nếu ảnh quá lớn để giải mã nhanh và chính xác
      const maxDim = 1200;
      let procRgba = rgbaData;
      let procW = imgWidth;
      let procH = imgHeight;

      if (imgWidth > maxDim || imgHeight > maxDim) {
        const scale = Math.min(maxDim / imgWidth, maxDim / imgHeight);
        procW = Math.max(1, Math.round(imgWidth * scale));
        procH = Math.max(1, Math.round(imgHeight * scale));
        procRgba = new Uint8Array(procW * procH * 4);
        for (let y = 0; y < procH; y++) {
          const srcY = Math.min(Math.floor(y / scale), imgHeight - 1);
          for (let x = 0; x < procW; x++) {
            const srcX = Math.min(Math.floor(x / scale), imgWidth - 1);
            const srcIdx = (srcY * imgWidth + srcX) * 4;
            const dstIdx = (y * procW + x) * 4;
            procRgba[dstIdx] = rgbaData[srcIdx];
            procRgba[dstIdx + 1] = rgbaData[srcIdx + 1];
            procRgba[dstIdx + 2] = rgbaData[srcIdx + 2];
            procRgba[dstIdx + 3] = rgbaData[srcIdx + 3];
          }
        }
      }

      // Tạo ma trận Int32 (0x00RRGGBB)
      const int32 = new Int32Array(procW * procH);
      for (let i = 0; i < procW * procH; i++) {
        const r = procRgba[i * 4];
        const g = procRgba[i * 4 + 1];
        const b = procRgba[i * 4 + 2];
        int32[i] = (r << 16) | (g << 8) | b;
      }

      // 2. Thử giải mã chiều ngang gốc
      let found = runZxing(int32, procW, procH);
      if (found) return found;

      // 3. Nếu chưa thấy, xoay 90 độ (quét chiều dọc)
      const rot1 = rotate90(int32, procW, procH);
      found = runZxing(rot1.pixels, rot1.width, rot1.height);
      if (found) return found;

      // 4. Nếu vẫn chưa thấy và ảnh bị downscale, thử quét lại trên ảnh gốc
      if (procW !== imgWidth || procH !== imgHeight) {
        const fullInt32 = new Int32Array(imgWidth * imgHeight);
        for (let i = 0; i < imgWidth * imgHeight; i++) {
          fullInt32[i] = (rgbaData[i * 4] << 16) | (rgbaData[i * 4 + 1] << 8) | rgbaData[i * 4 + 2];
        }
        found = runZxing(fullInt32, imgWidth, imgHeight);
        if (found) return found;

        const fullRot = rotate90(fullInt32, imgWidth, imgHeight);
        found = runZxing(fullRot.pixels, fullRot.width, fullRot.height);
        if (found) return found;
      }
    } catch (err) {
      console.log('Error decodeFromImage:', err);
    }
    return null;
  };

  const importImage = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      base64: true,
      allowsEditing: false,
    });
    if (r.canceled || !r.assets || !r.assets.length) return;
    const asset = r.assets[0];

    try {
      // 1. Thử hàm scan native trước
      let res = null;
      if (typeof scanFromURLAsync === 'function') {
        res = await scanFromURLAsync(asset.uri, TYPES);
      } else if (CameraView && typeof CameraView.scanFromURLAsync === 'function') {
        res = await CameraView.scanFromURLAsync(asset.uri, TYPES);
      }

      let item = res && res.length ? itemFromScan(res[0].type, res[0].data, Platform.OS) : null;

      // 2. Nếu scan native không phát hiện được (hoặc iOS không hỗ trợ 1D barcode từ file), fallback sang decodeFromImage
      if (!item) {
        item = await decodeFromImage(asset);
      }

      if (!item) {
        setPopup('warning');
        return;
      }
      handleItem(item, false);
    } catch (e) {
      const fallbackItem = await decodeFromImage(asset);
      if (fallbackItem) {
        handleItem(fallbackItem, false);
      } else {
        setPopup('warning');
      }
    }
  };

  const fmt = barcodeFormatForLength(code.length);
  const canSearch = /^\d+$/.test(code) && !!fmt;
  const search = () => {
    if (!canSearch) return;
    const item = makeBarcodeItem(fmt, code, 'scanned');
    setPopup(null); setCode(''); handleItem(item, false);
  };
  const doneMulti = () => {
    if (session.length) { const list = [...session].reverse(); app.addScans(list); navigation.navigate('MultiResult', { items: list }); }
    setSession([]); setMulti(false);
  };
  const cancelMulti = () => { setSession([]); setMulti(false); };

  const box = s(332);
  const granted = perm && perm.granted;
  return (
    <View style={{ flex: 1, backgroundColor: '#2A2118' }}>
      {granted && focused ? (
        <CameraView style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} zoom={ZOOMS.find((z) => z[0] === zoomKey)[1]}
          barcodeScannerSettings={{ barcodeTypes: TYPES }} onBarcodeScanned={onScanned} />
      ) : null}
      {!granted ? (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 32 }]}>
          <Ionicons name="camera-outline" size={56} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 16, textAlign: 'center', marginVertical: 14 }}>{perm && !perm.canAskAgain ? 'Camera access is turned off. Enable it in Settings to scan codes.' : 'Allow camera access to scan QR codes and barcodes.'}</Text>
          {(!perm || perm.canAskAgain) && <TouchableOpacity onPress={requestPerm} style={st.permBtn}><Text style={{ color: '#fff', fontWeight: '600' }}>Allow camera</Text></TouchableOpacity>}
        </View>
      ) : null}

      <View style={[st.top, { paddingTop: insets.top + s(2) }]}>
        <TouchableOpacity onPress={() => setTorch(!torch)} hitSlop={12}><FlashIcon on={torch} size={34} /></TouchableOpacity>
        <View style={st.pill}>
          <Text style={st.pillT}>Product Verification</Text>
          <TouchableOpacity onPress={() => setPopup('info')} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} style={{ marginHorizontal: 8 }}>
            <Ionicons name="information-circle-outline" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={st.switchWrap}>
            <Switch
              value={verify}
              onValueChange={setVerify}
              trackColor={{ true: C.primary, false: '#CBD5E1' }}
              thumbColor="#fff"
              style={Platform.OS === 'ios' ? { transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] } : undefined}
            />
          </View>
        </View>
      </View>

      <Text style={[st.hint, { top: insets.top + s(110) }]}>{'Point the camera at\nthe QR code or barcode to scan'}</Text>
      <View pointerEvents="none" style={{ position: 'absolute', left: (s(430) - box) / 2, top: insets.top + s(192), width: box, height: box }}>
        {['tl', 'tr', 'bl', 'br'].map((c) => <View key={c} style={[st.corner, st[c]]} />)}
      </View>

      {multi ? (
        <View style={st.multiWrap}>
          <View style={st.zoom}>
            {ZOOMS.map(([k]) => (
              <TouchableOpacity key={k} onPress={() => setZoomKey(k)} style={[st.zoomI, zoomKey === k && { backgroundColor: '#000' }]}>
                <Text style={{ color: zoomKey === k ? '#FFD60A' : '#fff', fontSize: 12, fontWeight: '600' }}>{k}</Text>
              </TouchableOpacity>))}
          </View>
          <View style={st.multiBar}>
            <TouchableOpacity onPress={cancelMulti} hitSlop={10} style={{ padding: 6 }}><Ionicons name="close" size={24} color="#fff" /></TouchableOpacity>
            <Text style={{ color: '#fff', flex: 1, marginLeft: 10, fontSize: 16 }}>{session.length} Scan</Text>
            <TouchableOpacity onPress={doneMulti} style={st.done}><Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>Done</Text></TouchableOpacity>
          </View>
        </View>
      ) : null}

      <View style={st.toolbar}>
        <Tool label="Import" onPress={importImage}><Ionicons name="image" size={26} color="#fff" /></Tool>
        <Tool label="Write" onPress={() => setPopup('write')}><WriteIcon size={30} /></Tool>
        <Tool label="Multi Scan" onPress={() => { setSession([]); setMulti(true); }}><Ionicons name="copy" size={26} color="#fff" /></Tool>
      </View>

      <Overlay visible={popup === 'info'} dim={false} onBackdrop={() => setPopup(null)}>
        <AlertCard title="Product Verification" button="Done" onPress={() => setPopup(null)}
          message="Turn on Product Verification to check a scanned barcode against online product data. When a match is found, you can review the product details and available retailers." />
      </Overlay>
      <Overlay visible={popup === 'warning'} dim={false} onBackdrop={() => setPopup(null)}>
        <AlertCard title="Warning" button="OK" onPress={() => setPopup(null)} message="No QR Code or BarCode detected. Please try again with a different image." />
      </Overlay>
      <Overlay visible={popup === 'write'} onBackdrop={() => { setPopup(null); setCode(''); }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={st.card}>
            <Text style={st.cTitle}>Enter code</Text>
            <TextInput value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 13))} keyboardType="number-pad" style={st.input} autoFocus />
            <TouchableOpacity disabled={!canSearch} onPress={search} style={[st.search, { backgroundColor: canSearch ? C.primary : C.inactive }]}><Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Search</Text></TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Overlay>
    </View>
  );
}
const Tool = ({ label, onPress, children }) => (
  <TouchableOpacity onPress={onPress} style={{ alignItems: 'center', flex: 1, justifyContent: 'center' }}>
    <View style={{ height: 30, justifyContent: 'center' }}>{children}</View>
    <Text style={{ color: '#fff', fontSize: 13, marginTop: 4 }}>{label}</Text>
  </TouchableOpacity>
);
const K = 44, W = 7;
const st = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#fff', borderRadius: 24, paddingLeft: 14, paddingRight: 6, height: 46, backgroundColor: 'rgba(0,0,0,0.12)' },
  pillT: { color: '#fff', fontSize: 15, fontWeight: '600' },
  switchWrap: { height: '100%', justifyContent: 'center', alignItems: 'center' },
  hint: { position: 'absolute', left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 20, lineHeight: 27, textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 4 },
  corner: { position: 'absolute', width: K, height: K, borderColor: '#fff' },
  tl: { top: 0, left: 0, borderTopWidth: W, borderLeftWidth: W }, tr: { top: 0, right: 0, borderTopWidth: W, borderRightWidth: W },
  bl: { bottom: 0, left: 0, borderBottomWidth: W, borderLeftWidth: W }, br: { bottom: 0, right: 0, borderBottomWidth: W, borderRightWidth: W },
  toolbar: { position: 'absolute', bottom: 16, left: '14%', right: '14%', height: 78, flexDirection: 'row', backgroundColor: 'rgba(60,45,30,0.65)', borderRadius: 14, paddingVertical: 10 },
  multiWrap: { position: 'absolute', left: 16, right: 16, bottom: 110, alignItems: 'center' },
  zoom: { flexDirection: 'row', backgroundColor: 'rgba(60,45,30,0.65)', borderRadius: 20, padding: 3, marginBottom: 14 },
  zoomI: { minWidth: 38, height: 30, paddingHorizontal: 6, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  multiBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', borderRadius: 12, paddingHorizontal: 10, height: 58, alignSelf: 'stretch', backgroundColor: 'rgba(0,0,0,0.15)' },
  done: { backgroundColor: C.primary, borderRadius: 6, paddingHorizontal: 22, height: 36, alignItems: 'center', justifyContent: 'center' },
  permBtn: { backgroundColor: C.primary, borderRadius: 10, paddingHorizontal: 22, height: 44, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginHorizontal: 24 },
  cTitle: { fontSize: 18, fontWeight: '700', color: C.text, textAlign: 'center', marginBottom: 12 },
  input: { height: 48, borderWidth: 1, borderColor: C.line, borderRadius: 8, marginBottom: 14, paddingHorizontal: 12, fontSize: 16 },
  search: { height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
