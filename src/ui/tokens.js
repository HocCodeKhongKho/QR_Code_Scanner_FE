// Màu giao diện theo chế độ Light / Dark
export const LIGHT_COLORS = {
  primary: '#1B1FEB',
  inactive: '#717680',
  bg: '#FFFFFF',
  card: '#FFFFFF',
  field: '#F1F5F9',
  segment: '#E2E8F0',
  text: '#111111',
  sub: '#6B7280',
  line: '#E5E7EB',
  danger: '#E5282D',
  link: '#0A7AFF',
  isDark: false,
};

export const DARK_COLORS = {
  primary: '#3F44FE',
  inactive: '#9CA3AF',
  bg: '#0F172A',
  card: '#1E293B',
  field: '#1E293B',
  segment: '#334155',
  text: '#F8FAFC',
  sub: '#94A3B8',
  line: '#334155',
  danger: '#EF4444',
  link: '#38BDF8',
  isDark: true,
};

// C mặc định tương thích ngược
export const C = { ...LIGHT_COLORS };
// Icon: các loại có file Figma (img) dùng ảnh; còn lại dùng icon vector tạm (thay khi có file).
export const TYPE = {
  phone: { icon: 'call', lib: 'ion', bg: '#64C566' },
  website: { icon: 'globe-outline', lib: 'ion', bg: '#D8673A' },
  email: { icon: 'mail', lib: 'ion', bg: '#E15241' },
  sms: { icon: 'chatbubble', lib: 'ion', bg: '#345FF5' },
  contact: { icon: 'person', lib: 'ion', bg: '#FF8800' },
  text: { img: require('../../assets/icons/text.png') },
  wifi: { icon: 'wifi', lib: 'ion', bg: '#345FF5' },
  appstore: { img: require('../../assets/icons/appstore.png') },
  calendar: { icon: 'calendar', lib: 'ion', bg: '#6B63E6' },
  location: { icon: 'location', lib: 'ion', bg: '#64C566' },
  barcode: { icon: 'barcode-scan', lib: 'mci', bg: '#6B63E6' },
  facebook: { img: require('../../assets/icons/facebook.png') },
  instagram: { img: require('../../assets/icons/instagram.png') },
  twitter: { img: require('../../assets/icons/twitter.png') },
  whatsapp: { img: require('../../assets/icons/whatsapp.png') },
  youtube: { icon: 'youtube', lib: 'fa5', bg: '#FF0000' },
  snapchat: { img: require('../../assets/icons/snapchat.png') },
  tiktok: { img: require('../../assets/icons/tiktok.png') },
  linkedin: { icon: 'linkedin-in', lib: 'fa5', bg: '#0A66C2' },
};
