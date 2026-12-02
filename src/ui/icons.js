import React from 'react';
import Svg, { Path, Rect, Line } from 'react-native-svg';

// Đèn flash (từ icon_bật_flash.svg). Tắt = cùng hình, thêm nét gạch chéo.
export const FlashIcon = ({ on, size = 30, color = '#fff' }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <Path d="M26.1215 5H13.9748L13.9731 9.25667L13.9748 16.3533V21.6667H18.3331V31.41L22.6915 25.07L29.8398 14.6483H23.3331L26.1215 5Z" fill={color} />
    {!on && <Line x1="7" y1="6" x2="33" y2="34" stroke={color} strokeWidth="2.6" strokeLinecap="round" />}
  </Svg>
);
// Biểu tượng Write: phần vạch của icon_write.svg (bỏ chữ, chữ do màn hình tự vẽ).
export const WriteIcon = ({ size = 28, color = '#fff' }) => (
  <Svg width={size} height={size * 0.8} viewBox="18 9 28 22" fill="none">
    <Path d="M20 29V11H22.1818V29H20ZM23.2727 29V11H25.4545V29H23.2727ZM26.5455 29V11H27.6364V29H26.5455ZM29.8182 29V11H32V29H29.8182ZM33.0909 29V11H36.3636V29H33.0909ZM37.4545 29V11H38.5455V29H37.4545ZM40.7273 29V11H44V29H40.7273Z" fill={color} />
  </Svg>
);
// Icon tab Scanner (từ icon_scanner.svg; bỏ chữ, màu theo trạng thái tab).
export const ScannerTabIcon = ({ size = 28, color }) => (
  <Svg width={size} height={size} viewBox="22 2.5 23 23" fill="none">
    <Path d="M24.7498 8.21865V7.0624C24.7498 6.44909 24.9935 5.8609 25.4271 5.42722C25.8608 4.99354 26.449 4.7499 27.0623 4.7499H29.3748M24.7498 19.7812V20.9374C24.7498 21.5507 24.9935 22.1389 25.4271 22.5726C25.8608 23.0063 26.449 23.2499 27.0623 23.2499H29.3748M38.6248 4.7499H40.9373C41.5506 4.7499 42.1388 4.99354 42.5725 5.42722C43.0062 5.8609 43.2498 6.44909 43.2498 7.0624V8.21865M38.6248 23.2499H40.9373C41.5506 23.2499 42.1388 23.0063 42.5725 22.5726C43.0062 22.1389 43.2498 21.5507 43.2498 20.9374V19.7812" stroke={color} strokeWidth="1.54167" strokeLinecap="round" strokeLinejoin="round" />
    <Rect x="26.8" y="6.36" width="14.4" height="14.4" rx="3.1" fill={color} />
    <Line x1="26.8" y1="12.53" x2="41.2" y2="12.53" stroke="#fff" strokeWidth="1.54167" />
  </Svg>
);
