// Dựng nội dung mã (payload) từ các trường, phân tích nội dung quét được, kiểm tra hợp lệ.
import { TYPES, BARCODE_FORMATS, isBarcodeFormat, SOCIAL_KEYS, typeLabel } from './types';

// ====== QUY TẮC HỢP LỆ (đặt một chỗ để dễ đối chiếu với bảng ràng buộc dữ liệu trong báo cáo) ======
export const RULES = {
  url: /^https?:\/\/[^\s]+\.[^\s]{2,}$/i,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^\+?[0-9\s().-]{8,20}$/,
  birthday: /^\d{2}\/\d{2}\/\d{4}$/,
  dateTime: /^\d{2}\/\d{2}\/\d{4}(?: \d{2}:\d{2})?$/,
};
const digitsOf = (s) => (s || '').replace(/\D/g, '');
const num = (s) => (s === '' || s == null ? NaN : Number(String(s).replace(',', '.')));

export function parseDateTime(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?$/.exec((s || '').trim());
  if (!m) return null;
  const hh = m[4] ? +m[4] : 0;
  const mm = m[5] ? +m[5] : 0;
  if (hh > 23 || mm > 59) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1], hh, mm);
  return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null;
}
const pad = (n) => String(n).padStart(2, '0');
const ics = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const fromIcs = (s) => {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/.exec(s || '');
  if (!m) return s || '';
  const hasTime = m[4] && m[5] && !(m[4] === '00' && m[5] === '00');
  return hasTime ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : `${m[3]}/${m[2]}/${m[1]}`;
};

// Hợp lệ khi: mọi trường bắt buộc đã nhập đúng; trường tùy chọn nếu có nhập thì phải đúng.
export function isValid(type, f) {
  if (isBarcodeFormat(type)) return /^\d+$/.test(f.number || '') && f.number.length === BARCODE_FORMATS[type].digits;
  const t = (k) => (f[k] || '').trim();
  switch (type) {
    case 'phone': return RULES.phone.test(t('phone'));
    case 'website': case 'appstore': return RULES.url.test(t('url'));
    case 'email': return RULES.email.test(t('email'));
    case 'sms': return RULES.phone.test(t('phone'));
    case 'contact':
      return !!t('firstName') && (!t('phone') || RULES.phone.test(t('phone'))) && (!t('email') || RULES.email.test(t('email')))
        && (!t('birthday') || RULES.birthday.test(t('birthday'))) && (!t('url') || RULES.url.test(t('url')));
    case 'text': return !!t('text');
    case 'wifi': return !!t('ssid');
    case 'calendar': {
      const a = parseDateTime(t('start')), b = parseDateTime(t('end'));
      return !!t('summary') && !!a && !!b && b >= a && (!t('url') || RULES.url.test(t('url')));
    }
    case 'location': {
      const la = num(t('lat')), lo = num(t('lon'));
      return la >= -90 && la <= 90 && lo >= -180 && lo <= 180 && (!t('alt') || !isNaN(num(t('alt'))));
    }
    case 'whatsapp': return digitsOf(t('username')).length >= 8;
    default: return SOCIAL_KEYS.includes(type) ? !!t('username') && !/\s/.test(t('username')) : false;
  }
}

// ====== Mạng xã hội ======
const SOCIAL = {
  facebook: { hosts: ['facebook.com', 'fb.com', 'm.facebook.com'], base: (u) => `https://www.facebook.com/${u}` },
  instagram: { hosts: ['instagram.com'], base: (u) => `https://www.instagram.com/${u}` },
  twitter: { hosts: ['twitter.com', 'x.com'], base: (u) => `https://twitter.com/${u}` },
  whatsapp: { hosts: ['wa.me', 'whatsapp.com', 'api.whatsapp.com'], base: (u) => `https://wa.me/${digitsOf(u)}` },
  youtube: { hosts: ['youtube.com', 'youtu.be', 'm.youtube.com'], base: (u) => `https://www.youtube.com/@${u}` },
  snapchat: { hosts: ['snapchat.com'], base: (u) => `https://www.snapchat.com/add/${u}` },
  tiktok: { hosts: ['tiktok.com', 'vm.tiktok.com'], base: (u) => `https://www.tiktok.com/@${u}` },
  linkedin: { hosts: ['linkedin.com'], base: (u) => `https://www.linkedin.com/in/${u}` },
};
const hostOf = (url) => { const m = /^https?:\/\/([^/?#:]+)/i.exec(url); return m ? m[1].toLowerCase().replace(/^www\./, '') : null; };
const lastSegment = (url) => {
  const p = url.replace(/^https?:\/\/[^/]+/i, '').split(/[?#]/)[0].split('/').filter(Boolean);
  return (p[p.length - 1] || '').replace(/^@/, '');
};

// ====== Dựng payload ======
export function buildPayload(type, f) {
  if (isBarcodeFormat(type)) return f.number;
  const t = (k) => (f[k] || '').trim();
  switch (type) {
    case 'phone': return `tel:${t('phone').replace(/[\s().-]/g, '')}`;
    case 'website': case 'appstore': return t('url');
    case 'email': {
      const q = [];
      if (t('subject')) q.push(`subject=${encodeURIComponent(t('subject'))}`);
      if (t('body')) q.push(`body=${encodeURIComponent(t('body'))}`);
      return `mailto:${t('email')}${q.length ? '?' + q.join('&') : ''}`;
    }
    case 'sms': return `SMSTO:${t('phone').replace(/[\s().-]/g, '')}:${t('message')}`;
    case 'contact': {
      const L = ['BEGIN:VCARD', 'VERSION:3.0', `N:${t('lastName')};${t('firstName')};;;`, `FN:${[t('firstName'), t('lastName')].filter(Boolean).join(' ')}`];
      if (t('phone')) L.push(`TEL:${t('phone')}`);
      if (t('email')) L.push(`EMAIL:${t('email')}`);
      if (t('organization')) L.push(`ORG:${t('organization')}`);
      if (t('title')) L.push(`TITLE:${t('title')}`);
      if (t('birthday')) { const [d, m, y] = t('birthday').split('/'); L.push(`BDAY:${y}-${m}-${d}`); }
      if (t('nickname')) L.push(`NICKNAME:${t('nickname')}`);
      if (t('address')) L.push(`ADR:;;${t('address')};;;;`);
      if (t('url')) L.push(`URL:${t('url')}`);
      if (t('notes')) L.push(`NOTE:${t('notes')}`);
      L.push('END:VCARD');
      return L.join('\n');
    }
    case 'text': return f.text;
    case 'wifi': {
      const enc = f.encryption === 'None' || f.encryption === 'nopass' ? 'nopass' : (f.encryption || 'WPA');
      return `WIFI:T:${enc};S:${t('ssid')};P:${t('password')};;`;
    }
    case 'calendar': {
      const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `SUMMARY:${t('summary')}`];
      if (t('description')) L.push(`DESCRIPTION:${t('description')}`);
      if (t('url')) L.push(`URL:${t('url')}`);
      L.push(`DTSTART:${ics(parseDateTime(t('start')))}`, `DTEND:${ics(parseDateTime(t('end')))}`, 'END:VEVENT', 'END:VCALENDAR');
      return L.join('\n');
    }
    case 'location': return `geo:${num(t('lat'))},${num(t('lon'))}${t('alt') ? ',' + num(t('alt')) : ''}`;
    default: return SOCIAL[type] ? SOCIAL[type].base(t('username').replace(/^@/, '')) : '';
  }
}

// ====== Phân tích nội dung quét được ======
const vcardField = (lines, name) => {
  for (const l of lines) {
    const i = l.indexOf(':'); if (i < 0) continue;
    if (l.slice(0, i).split(';')[0].toUpperCase() === name) return l.slice(i + 1).trim();
  }
  return '';
};
export function parsePayload(raw) {
  const s = (raw || '').trim();
  const up = s.toUpperCase();
  if (up.startsWith('BEGIN:VCARD')) {
    const lines = s.split(/\r?\n/);
    const n = vcardField(lines, 'N').split(';');
    const bd = vcardField(lines, 'BDAY'); const m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(bd);
    return { type: 'contact', fields: {
      firstName: n[1] || '', lastName: n[0] || '', phone: vcardField(lines, 'TEL'), email: vcardField(lines, 'EMAIL'),
      organization: vcardField(lines, 'ORG'), title: vcardField(lines, 'TITLE'), birthday: m ? `${m[3]}/${m[2]}/${m[1]}` : '',
      nickname: vcardField(lines, 'NICKNAME'), address: vcardField(lines, 'ADR').split(';').filter(Boolean).join(', '),
      url: vcardField(lines, 'URL'), notes: vcardField(lines, 'NOTE') } };
  }
  if (up.startsWith('MECARD:')) {
    const g = (k) => { const m = new RegExp(`${k}:([^;]*)`, 'i').exec(s); return m ? m[1] : ''; };
    const n = g('N').split(',');
    return { type: 'contact', fields: { firstName: n[1] || n[0] || '', lastName: n[1] ? n[0] : '', phone: g('TEL'), email: g('EMAIL'), organization: g('ORG'), title: '', birthday: '', nickname: '', address: g('ADR'), url: g('URL'), notes: g('NOTE') } };
  }
  if (up.startsWith('BEGIN:VEVENT') || up.startsWith('BEGIN:VCALENDAR')) {
    const lines = s.split(/\r?\n/);
    return { type: 'calendar', fields: { summary: vcardField(lines, 'SUMMARY'), description: vcardField(lines, 'DESCRIPTION'), url: vcardField(lines, 'URL'), start: fromIcs(vcardField(lines, 'DTSTART')), end: fromIcs(vcardField(lines, 'DTEND')) } };
  }
  if (up.startsWith('WIFI:')) {
    const g = (k) => { const m = new RegExp(`(?:^|;|:)${k}:((?:\\\\.|[^;])*)`, 'i').exec(s.slice(5)); return m ? m[1].replace(/\\(.)/g, '$1') : ''; };
    const enc = g('T') || (g('P') ? 'WPA' : 'nopass');
    return { type: 'wifi', fields: { ssid: g('S'), password: g('P'), encryption: enc } };
  }
  if (/^tel:/i.test(s)) return { type: 'phone', fields: { phone: s.slice(4) } };
  if (/^mailto:/i.test(s)) {
    const [addr, q = ''] = s.slice(7).split('?');
    const p = {}; q.split('&').forEach((kv) => { const [k, v] = kv.split('='); if (k) p[k.toLowerCase()] = decodeURIComponent(v || ''); });
    return { type: 'email', fields: { email: addr, subject: p.subject || '', body: p.body || '' } };
  }
  if (/^matmsg:/i.test(s)) {
    const g = (k) => { const m = new RegExp(`${k}:([^;]*)`, 'i').exec(s); return m ? m[1] : ''; };
    return { type: 'email', fields: { email: g('TO'), subject: g('SUB'), body: g('BODY') } };
  }
  if (/^smsto?:/i.test(s)) {
    const rest = s.replace(/^smsto?:/i, '');
    const [a, ...b] = rest.split(/[:?]/);
    const msg = b.join(':').replace(/^body=/i, '');
    return { type: 'sms', fields: { phone: a, message: msg } };
  }
  if (/^geo:/i.test(s)) {
    const [c] = s.slice(4).split('?'); const [la, lo, al] = c.split(',');
    return { type: 'location', fields: { lat: la || '', lon: lo || '', alt: al || '' } };
  }
  if (/^https?:\/\//i.test(s)) {
    const host = hostOf(s);
    if (host && /(^|\.)(apps\.apple\.com|itunes\.apple\.com)$|^play\.google\.com$/.test(host)) return { type: 'appstore', fields: { url: s } };
    for (const k of Object.keys(SOCIAL)) {
      if (SOCIAL[k].hosts.some((h) => host === h || host.endsWith('.' + h))) return { type: k, fields: { username: lastSegment(s) || s } };
    }
    return { type: 'website', fields: { url: s } };
  }
  return { type: 'text', fields: { text: s } };
}

// ====== Tạo item ======
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function describe(item) {
  if (item.type === 'barcode') return { title: 'Barcode', sub: `${BARCODE_FORMATS[item.format].label} ${item.fields.number}` };
  const f = item.fields; const label = typeLabel(item.type);
  const sub = {
    phone: f.phone, website: f.url, email: f.email, sms: f.phone, contact: [f.firstName, f.lastName].filter(Boolean).join(' '),
    text: f.text, wifi: f.ssid, appstore: f.url, calendar: f.summary, location: `${f.lat}, ${f.lon}`,
  }[item.type] ?? f.username;
  return { title: label, sub: (sub || '').toString().split('\n')[0] };
}
export function makeBarcodeItem(format, number, kind) {
  return { id: uid(), kind, type: 'barcode', format, fields: { number }, value: number, createdAt: Date.now(), fg: '#000000', bg: '#FFFFFF' };
}
// Quét từ camera/ảnh. Trả về item hoặc null nếu loại mã không hỗ trợ.
export function itemFromScan(scanType, data, platform) {
  const t = String(scanType || '').toLowerCase();
  if (t === 'qr') {
    const p = parsePayload(data);
    return { id: uid(), kind: 'scanned', type: p.type, format: 'qr', fields: p.fields, value: data, createdAt: Date.now(), fg: '#000000', bg: '#FFFFFF' };
  }
  let fmt = { ean13: 'ean13', ean8: 'ean8', upc_a: 'upca', upc_e: 'upce', upca: 'upca', upce: 'upce', code128: 'code128', code39: 'code39', itf: 'itf', codabar: 'codabar' }[t];
  let number = String(data || '').trim();
  if (platform === 'ios' && fmt === 'ean13' && number.startsWith('0') && number.length === 13) { fmt = 'upca'; number = number.slice(1); }
  
  // Nếu là EAN / UPC mà chưa xác định chính xác fmt thì đoán theo độ dài số
  if (!fmt && /^\d+$/.test(number)) {
    if (number.length === 13) fmt = 'ean13';
    else if (number.length === 12) fmt = 'upca';
    else if (number.length === 8) fmt = 'ean8';
  }

  // Mặc định nếu không khớp format cụ thể
  if (!fmt) fmt = 'ean13';

  return makeBarcodeItem(fmt, number, 'scanned');
}
export function itemFromForm(type, fields, colors) {
  const isBar = isBarcodeFormat(type);
  const value = buildPayload(type, fields);
  return { id: uid(), kind: 'created', type: isBar ? 'barcode' : type, format: isBar ? type : 'qr', fields: isBar ? { number: fields.number } : fields, value, createdAt: Date.now(), fg: isBar ? '#000000' : colors.fg, bg: isBar ? '#FFFFFF' : colors.bg };
}
export const barcodeFormatForLength = (n) => ({ 8: 'ean8', 12: 'upca', 13: 'ean13' }[n] || null);
