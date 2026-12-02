// Định nghĩa 22 loại mã: nhóm, nhãn, các trường nhập. Dùng chung cho Create / Result / History.
// Nhãn và placeholder lấy từ thiết kế.
export const GROUPS = [
  ['Personal', ['phone', 'website', 'email', 'sms', 'contact']],
  ['Utilities', ['text', 'wifi', 'appstore', 'calendar', 'location']],
  ['Barcode', ['ean8', 'ean13', 'upca', 'upce']],
  ['Social', ['facebook', 'instagram', 'twitter', 'whatsapp', 'youtube', 'snapchat', 'tiktok', 'linkedin']],
];
export const BARCODE_FORMATS = {
  ean8: { label: 'EAN-8', digits: 8, ph: 'e.g. 12345678' },
  ean13: { label: 'EAN-13', digits: 13, ph: 'e.g. 1234567890123' },
  upca: { label: 'UPC-A', digits: 12, ph: 'e.g. 123456789012' },
  upce: { label: 'UPC-E', digits: 8, ph: 'e.g. 12345678' },
  code128: { label: 'Code 128', digits: 0, ph: 'Barcode' },
  code39: { label: 'Code 39', digits: 0, ph: 'Barcode' },
  itf: { label: 'ITF', digits: 0, ph: 'Barcode' },
  codabar: { label: 'Codabar', digits: 0, ph: 'Barcode' },
};
export const isBarcodeFormat = (k) => !!BARCODE_FORMATS[k];

const social = (label, ph) => ({ label, fields: [{ key: 'username', label: 'User Name', ph: ph || 'Type here' }] });
export const TYPES = {
  phone: { label: 'Phone', fields: [{ key: 'phone', label: 'Phone Number', icon: 'call-outline', ph: '0123 456 789', kb: 'phone-pad' }] },
  website: { label: 'Website', formTitle: 'URL', fields: [{ key: 'url', label: 'URL', ph: 'https://example', kb: 'url', multi: true }] },
  email: { label: 'Email', fields: [
    { key: 'email', label: 'Email', icon: 'mail-outline', ph: 'email@example.com', kb: 'email-address' },
    { key: 'subject', label: 'Subject', ph: 'Type subject here', optional: true },
    { key: 'body', label: 'Body', ph: 'Type message here', multi: true, optional: true }] },
  sms: { label: 'SMS', fields: [
    { key: 'phone', label: 'Phone Number', icon: 'call-outline', ph: '0123 456 789', kb: 'phone-pad' },
    { key: 'message', label: 'SMS', ph: 'Type message here', multi: true, optional: true }] },
  contact: { label: 'Contact', importBtn: 'Import from Contacts', fields: [
    { key: 'firstName', label: 'First Name', icon: 'person-outline', ph: 'Type first name here' },
    { key: 'lastName', label: 'Last Name', icon: 'person-outline', ph: 'Type last name here', optional: true },
    { key: 'phone', label: 'Phone number', icon: 'call-outline', ph: '0123 456 789', kb: 'phone-pad', optional: true },
    { key: 'email', label: 'Email', icon: 'mail-outline', ph: 'email@example.com', kb: 'email-address', optional: true },
    { key: 'organization', label: 'Organization', ph: 'Type organization here', optional: true },
    { key: 'title', label: 'Title', ph: 'Owner', optional: true },
    { key: 'birthday', label: 'Birthdate', ph: 'dd/mm/yyyy', optional: true },
    { key: 'nickname', label: 'Nickname', icon: 'person-outline', ph: 'Type nickname here', optional: true },
    { key: 'address', label: 'Address', ph: 'Type address here', optional: true },
    { key: 'url', label: 'URL', ph: 'https://example', kb: 'url', optional: true },
    { key: 'notes', label: 'Notes', ph: 'Type notes here', optional: true }] },
  text: { label: 'Text', fields: [{ key: 'text', label: 'Text', ph: 'Type text here', multi: true }] },
  wifi: { label: 'Wifi', fields: [
    { key: 'ssid', label: 'Network name', ph: 'Type network name here' },
    { key: 'password', label: 'Password', ph: 'Type password here', optional: true }] },
  appstore: { label: 'AppStore', fields: [{ key: 'url', label: 'App link', ph: 'http://apps.apple.com/yourapp', kb: 'url', multi: true }] },
  calendar: { label: 'Calendar', fields: [
    { key: 'summary', label: 'Summary', ph: "e.g. John Birthday's" },
    { key: 'description', label: 'Description', ph: 'Type description here', multi: true, optional: true },
    { key: 'url', label: 'URL', ph: 'https://example', kb: 'url', optional: true },
    { key: 'start', label: 'Start Date', ph: 'dd/mm/yyyy' },
    { key: 'end', label: 'End Date', ph: 'dd/mm/yyyy' }] },
  location: { label: 'Location', fields: [
    { key: 'lat', label: 'Latitude', ph: 'e.g 32.64891', kb: 'numbers-and-punctuation' },
    { key: 'lon', label: 'Longitude', ph: 'e.g -23.57125', kb: 'numbers-and-punctuation' },
    { key: 'alt', label: 'Altitude', ph: 'e.g. 34', kb: 'numbers-and-punctuation', optional: true }] },
  barcode: { label: 'Barcode', fields: [{ key: 'number', label: 'Code' }] },
  facebook: { label: 'Facebook', fields: [{ key: 'username', label: 'Profile ID', ph: 'Type profile ID here' }] },
  instagram: social('Instagram'), twitter: social('Twitter'),
  whatsapp: { label: 'WhatsApp', fields: [{ key: 'username', label: 'Phone Number', ph: 'e.g. 84123456789', kb: 'phone-pad' }] },
  youtube: social('Youtube'), snapchat: social('Snapchat'), tiktok: social('Tiktok'), linkedin: social('LinkedIn'),
};
export const SOCIAL_KEYS = ['facebook', 'instagram', 'twitter', 'whatsapp', 'youtube', 'snapchat', 'tiktok', 'linkedin'];
export const typeLabel = (k) => (TYPES[k] ? TYPES[k].label : k);
