// Dữ liệu sản phẩm MẪU cho Product Verification (chưa nối API thật).
// Thay hàm lookupProduct bằng lời gọi API khi tích hợp dịch vụ thật.
export const SAMPLE_PRODUCT = {
  name: 'Nike Air Max 270 React Black Vast Grey (GS) - 4.5Y',
  category: 'Category: Shoes',
  formats: 'UPC-A 193146226815, EAN-13 0193146226815',
  stores: [['DICKS Sporting Goods', '$64.97'], ['Foot Locker UK', '$64.97'], ['Nike AT', '$64.97'], ['Stadium Goods', '$64.97'], ['Side Kicks', '$64.97']],
  description: 'The Nike Air Max 270 React Black Vast Grey (GS) is now available at Side Kicks!',
  features: ['UK 4'],
  specs: [['Manufacturer', 'Nike'], ['MPN', 'BQ0103003'], ['Age Group', 'kids'], ['Gender', 'Unisex'], ['Color', 'black / vast grey-off noir / white'], ['Size', '4.5Y']],
};
const DB = { '0193146226815': SAMPLE_PRODUCT, '193146226815': SAMPLE_PRODUCT };
export const lookupProduct = (number) => {
  if (DB[number]) return DB[number];
  // Khi bật Product Verification, nếu quét mã vạch bất kỳ thì tạo thông tin xác thực sản phẩm mẫu cho mã đó
  return {
    ...SAMPLE_PRODUCT,
    formats: `EAN-13 / UPC-A: ${number}`,
    specs: [
      ['Barcode Number', String(number)],
      ['Manufacturer', 'Nike'],
      ['Status', 'Verified Original'],
      ['Country of Origin', 'Vietnam'],
      ['Verification Code', 'AUTH-' + String(number).slice(-6)],
    ],
  };
};
