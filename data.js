/* My Shipments — dataset derived from the captured Shopify admin page.
   Status values cover all 8 lifecycle states requested. Rates are present
   on booked/active/completed loads (others are N/A, as in the source). */
(function () {
  // Reusable building blocks pulled from the source screen
  const G = {
    coffee: 'Coffee table - 23"W x 18"L x 33"H',
    sofa: '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton',
    sofaShort: '3-seat sofa - Blue / Medium / Cotton',
    snow: 'Pair of Snowboards 33"W x 32"H x 5"D | 15.3"SH',
    snowShort: 'Pair of Snowboards',
    cabinet: 'Wooden Cabinet',
    wardrobe: 'Big Plastic 2 Door Wardrobe',
    wardrobe2: 'Pair of Big Plastic Two Door Wardrobe',
    bed: 'Bed frame with 2 storage boxes - White, 3-seat sofa - Blue / Medium / Cotton',
    wax: 'Selling Plans Ski Wax 15wX13Hx12D - Special Selling Plans Ski Wax',
  };
  const C = {
    austin: { city: 'Austin, TX', zip: '78701' },
    saranac: { city: 'Saranac Lake, NY', zip: '12983' },
    hudson: { city: 'Hudson, WY', zip: '82515' },
    summer: { city: 'Summerfield, NC', zip: '27358' },
    atlanta: { city: 'Atlanta, GA', zip: '30328' },
    stcloud: { city: 'St. Cloud, FL', zip: '34772' },
    baton: { city: 'Baton Rouge, LA', zip: '70801' },
    ny: { city: 'New York, NY', zip: '10013' },
    hutto: { city: 'Hutto, TX', zip: '78634' },
    round: { city: 'Round Rock, TX', zip: '78664' },
    chaska: { city: 'Chaska, MN', zip: '55318' },
  };

  // shipmentId, shopifyId, title, items, goods, pickup, delivery, uship, rate, status, posted
  const rows = [
    ['828330306', '1224', 'Coffee table - 23"W x 18"L x 33"H', 1, G.coffee, C.austin, C.austin, 64.2, 152.4, 'Active', 'Jun 4, 2026'],
    ['284911357', '1223', 'Coffee table - 23"W x 18"L x 33"H', 1, G.coffee, C.austin, C.saranac, 82.5, 261.9, 'Booked', 'Jun 3, 2026'],
    ['640548335', '1222', 'Coffee table - 23"W x 18"L x 33"H', 1, G.coffee, C.austin, C.austin, null, null, 'Saved', '—'],
    ['257330580', '1221', 'Coffee table - 23"W x 18"L x 33"H', 1, G.coffee, C.austin, C.hudson, null, null, 'Saved', '—'],
    ['893859080', '1221', 'Coffee table - 23"W x 18"L x 33"H', 1, G.coffee, C.austin, C.austin, null, null, 'Deleted', '—'],
    ['450576590', '1220', 'Big Plastic 2 Door Wardrobe', 1, G.wardrobe, C.austin, C.saranac, null, null, 'Saved', '—'],
    ['025726076', '1245', '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton', 1, G.sofa, C.austin, C.hudson, 118.0, 344.7, 'Active', 'Jun 5, 2026'],
    ['688134634', '1244', '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton', 1, G.sofa, C.austin, C.saranac, 96.3, 287.3, 'Booked', 'Jun 2, 2026'],
    ['830154780', '1243', '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton', 1, G.sofa, C.austin, C.summer, null, null, 'onHold', 'May 28, 2026'],
    ['927752502', '1242', '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton', 1, G.sofa, C.austin, C.saranac, null, null, 'Saved', '—'],
    ['137500879', '1241', 'Pair of Snowboards 33"W x 32"H x 5"D | 15.3"SH', 1, G.snow, C.atlanta, C.austin, null, null, 'Closed', 'May 19, 2026'],
    ['891142813', '1240', 'Selling Plans Ski Wax 15wX13H12D - ... and others', 2, G.wax, C.stcloud, C.austin, null, null, 'Saved', '—'],
    ['813550619', '1239', 'Pair of Big Plastic Two Door Wardrobe', 2, G.wardrobe2, C.stcloud, C.saranac, null, null, 'Deleted', '—'],
    ['749965374', '1211', '3-seat sofa - Blue / Medium / Cotton', 1, G.sofaShort, C.austin, C.hutto, 77.34, 287.33, 'Booked', 'Jun 1, 2026'],
    ['481198082', '1210', 'Wooden Cabinet', 1, G.cabinet, C.austin, C.ny, 71.5, 214.6, 'Completed', 'May 22, 2026'],
    ['496877807', '1210', 'Wooden Cabinet', 1, G.cabinet, C.austin, C.ny, null, null, 'Saved', '—'],
    ['980318776', '1209', 'Pair of Snowboards', 2, G.snowShort, C.baton, C.ny, null, null, 'Archived', 'Apr 30, 2026'],
    ['674980767', '1208', 'Pair of Snowboards', 2, G.snowShort, C.austin, C.austin, 57.5, 138.74, 'Booked', 'May 30, 2026'],
    ['523719420', '1207', 'Pair of Snowboards', 2, G.snowShort, C.austin, C.austin, 57.5, 138.74, 'Active', 'Jun 6, 2026'],
    ['113770704', '1206', 'Pair of Snowboards', 2, G.snowShort, C.baton, C.ny, null, null, 'Saved', '—'],
    ['486059453', '1235', 'Pair of Snowboards 33"W x 32"H x 5"D | 15.3"SH', 2, G.snow, C.stcloud, C.ny, null, null, 'Closed', 'May 11, 2026'],
    ['166094154', '1205', 'Pair of Snowboards', 2, G.snowShort, C.baton, C.ny, 49.9, 121.0, 'Active', 'Jun 7, 2026'],
    ['105506141', '1204', '3-seat sofa - Blue / Medium / Cotton', 1, G.sofaShort, C.austin, C.austin, null, null, 'Saved', '—'],
    ['023497658', '1204', '3-seat sofa - Blue / Medium / Cotton', 1, G.sofaShort, C.austin, C.austin, null, null, 'Archived', 'Apr 18, 2026'],
    ['149442822', '1203', 'Pair of Snowboards', 1, G.snowShort, C.baton, C.ny, null, null, 'Saved', '—'],
    ['438810444', '1200', 'Bed frame with 2 storage boxes - Whi... and others', 2, G.bed, C.austin, C.round, 134.2, 402.8, 'Completed', 'May 9, 2026'],
    ['115338388', '1202', '3-seat sofa - Blue / Medium / Cotton', 1, G.sofaShort, C.austin, C.ny, null, null, 'onHold', 'May 25, 2026'],
    ['407032727', '1201', '3-seat sofa - Blue / Medium / Cotton', 1, G.sofaShort, C.austin, C.ny, null, null, 'Saved', '—'],
    ['590908388', '1234', 'Pair of Snowboards 33"W x 32"H x 5"D | 15.3"SH', 2, G.snow, C.stcloud, C.ny, 61.0, 149.5, 'Active', 'Jun 8, 2026'],
    ['637150944', '1200', 'Bed frame with 2 storage boxes - Whi... and others', 2, G.bed, C.austin, C.round, null, null, 'Closed', 'May 2, 2026'],
    ['512941500', '1199', '3-seat sofa - Blue / Medium / Cotton', 1, G.sofaShort, C.austin, C.chaska, null, null, 'Saved', '—'],
    ['343972465', '1233', '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton', 1, G.sofa, C.atlanta, C.austin, 88.7, 263.1, 'Completed', 'Apr 27, 2026'],
    ['025443582', '1232', '3-seat sofa 112Wx25Dx30H - Blue / Medium / Cotton', 1, G.sofa, C.atlanta, C.ny, null, null, 'Archived', 'Apr 12, 2026'],
    ['258507626', '1231', 'Pair of Snowboards 33"W x 32"H x 5"D | 15.3"SH', 2, G.snow, C.stcloud, C.ny, 53.2, 129.9, 'Active', 'Jun 6, 2026'],
  ];

  window.SHIPMENTS = rows.map(function (r) {
    return {
      shipmentId: r[0], shopifyId: r[1], title: r[2], items: r[3], goods: r[4],
      pickup: r[5], delivery: r[6], uship: r[7], rate: r[8], status: r[9], posted: r[10],
    };
  });
})();
