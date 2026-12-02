let host = null;
export const registerHost = (fn) => { host = fn; return () => { host = null; }; };
// Trả về PNG dạng base64 của mã.
export const renderToBase64 = (item) => new Promise((resolve, reject) => {
  if (!host) return reject(new Error('Export host chưa sẵn sàng'));
  host(item, resolve, reject);
});
