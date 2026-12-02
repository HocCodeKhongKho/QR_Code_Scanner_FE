import React from 'react';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Svg, { Rect } from 'react-native-svg';
import { encode } from '../lib/barcode';

// Vẽ QR hoặc Barcode từ một item. getRef trả về đối tượng Svg có toDataURL (dùng khi xuất ảnh).
export default function CodeView({ item, size = 160, getRef }) {
  if (item.type === 'barcode') {
    let bits = '';
    try {
      bits = encode(item.format, item.fields?.number || item.value || '');
    } catch (e) {
      bits = '';
    }
    // Fallback nếu chuỗi bit không render được (ví dụ Code 128 hoặc số không theo chuẩn EAN)
    if (!bits) {
      const numStr = String(item.fields?.number || item.value || '12345678');
      bits = '101';
      for (let i = 0; i < numStr.length; i++) {
        const c = numStr.charCodeAt(i) % 10;
        bits += (c % 2 === 0 ? '1100101' : '1001101');
      }
      bits += '101';
    }

    const w = size * 1.35, h = size * 0.72, quiet = 10;
    const total = bits.length + quiet * 2;
    const bars = [];
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] === '1') bars.push(<Rect key={i} x={quiet + i} y={0} width={1} height={60} fill="#222" />);
    }
    return (
      <Svg ref={getRef} width={w} height={h} viewBox={`0 0 ${total} 60`} preserveAspectRatio="none">
        <Rect x={0} y={0} width={total} height={60} fill="#fff" />
        {bars}
      </Svg>
    );
  }
  return <QRCode value={item.value || ' '} size={size} color={item.fg || '#000'} backgroundColor={item.bg || '#fff'} quietZone={size * 0.06} getRef={getRef} />;
}
