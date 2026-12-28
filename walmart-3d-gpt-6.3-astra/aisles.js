// Coordinates transcribed from the ten enlarged Walmart map views. Keep gaps in
// the printed sequences. A code labels a fixture, not necessarily both faces.
export const groceryRuns = [
  // code, center z, department, display, stock tiles, fixture type
  // The stock tile here is for the reverse freezer face only.
  ['A1', 851, 'Fresh Produce', 'Chilled produce & juice', [81], 'cold'],
  ['A3', 827.5, 'Frozen', 'Frozen meals', [15, 82], 'cold'],
  ['A5', 804, 'Frozen', 'Frozen meals & vegetables', [80, 83], 'cold'],
  ['A7', 786, 'Grocery', 'Pasta & rice', [8, 9, 10, 86]],
  ['A9', 769, 'Grocery', 'Pasta & canned foods', [8, 9, 24, 25, 26, 87], 'soup'],
  ['A11', 752, 'Grocery', 'Pantry', [8, 10, 11, 87]],
  ['A13', 735, 'Grocery', 'Baking', [84, 85]],
  ['A15', 718, 'Grocery', 'Cereal', [0, 1, 2, 3]],
  ['A17', 701, 'Snacks & Beverages', 'Cookies & chips', [4, 5, 6, 7]],
  ['A19', 685, 'Snacks & Beverages', 'Crackers & chips', [4, 5, 6, 16, 17, 18]],
  ['A21', 665, 'Snacks & Beverages', 'Beverages', [16, 17, 18, 19, 23]],
  ['A23', 644, 'Household Paper', 'Paper products', [28, 29], 'paper'],
  ['A25', 624, 'Household Paper', 'Household paper', [29, 28], 'paper'],
  ['A27', 605, 'Alcohol', 'Beer & wine', [20, 21, 22], 'drinks'],
].map(([code, z, department, title, stock, kind = 'grocery']) => ({ code, z, department, title, stock, kind }))

// Where the model groups common items. Only the named products in
// pins have a section number from an actual product card.
export const chilledBays = [
  // Left and right limits on the open side, facing the produce tables.
  [664, 679, 'Scallions'],
  [679, 692, 'Parsley'],
  [692, 705, 'Radishes'],
  [705, 724, 'Broccoli'],
  [724, 737, 'Refrigerated orange juice'],
  [737, 747, 'Refrigerated apple juice'],
  [747, 763, 'Marketside Watermelon Chunks, Pre-Cut (Fresh)'],
  [763, 774, 'Pineapple chunks'],
].map(([left, right, item]) => ({ left, right, item, x: (left + right) / 2 }))
const watermelon = chilledBays.find((b) => b.item.startsWith('Marketside'))
export const suggestions = {
  A1: chilledBays.filter((b) => b !== watermelon).map((b) => b.item),
  A3: ['Ice cream', 'Frozen pizza', 'Waffles'],
  A5: ['Frozen vegetables', 'French fries', 'Frozen fruit'],
  A7: ['Rice', 'Pasta', 'Mac & cheese'],
  A9: ['Canned beans', 'Tuna', 'Chicken broth'],
  A11: ['Olive oil', 'Pasta sauce'],
  A13: ['Flour', 'Sugar', 'Pancake mix'],
  A15: ['Cereal', 'Oatmeal'],
  A17: ['Cookies', 'Crackers', 'Pretzels'],
  A19: ['Chips', 'Popcorn', 'Nuts'],
  A21: ['Soda', 'Water', 'Juice', 'Sparkling water'],
  A23: ['Paper towels', 'Napkins'],
  A25: ['Toilet paper', 'Tissues'],
  A27: ['Beer', 'Wine'],
}
// Project each pin horizontally within its pictured shelf. Position the
// camera in the facing aisle. Product fronts come from the supplied cards.
export const pins = {
  A1: {
    x: watermelon.x,
    z: 855,
    px: watermelon.x,
    pz: 863.5,
    angle: 0,
    pitch: -0.23,
    section: 16,
    item: watermelon.item,
    size: '16 oz',
    count: 9,
    width: 1.74,
  },
  A5: {
    x: 736.4,
    z: 808.5,
    px: 731,
    pz: 818,
    angle: 30,
    section: 20,
    item: 'Healthy Choice Simply Steamers Grilled Chicken & Broccoli Alfredo',
    size: '9.15 oz',
    color: '#197345',
    count: 6,
    width: 1.48,
  },
  A9: {
    x: 689,
    z: 772.2,
    px: 683.5,
    pz: 779.7,
    angle: 36,
    section: 5,
    item: 'Great Value Rotini',
    size: '16 oz',
    color: '#193f78',
    count: 8,
    width: 1.18,
  },
  A19: {
    x: 738,
    z: 688.2,
    px: 732.5,
    pz: 695.6,
    angle: 36,
    section: 14,
    item: 'Cheez-It Original Baked Snack Crackers',
    size: '21 oz',
    color: '#ae201d',
    count: 8,
    width: 1.22,
  },
  A29: {
    x: 794.5,
    z: 575,
    px: 786,
    pz: 588,
    angle: 33,
    section: 33,
    item: 'Simply Fruit Punch Juice Drink',
    size: '52 fl oz',
    color: '#ab2933',
    count: 9,
    width: 1.01,
  },
  A10: {
    x: 695,
    z: 765.8,
    px: 687,
    pz: 758,
    angle: 134,
    count: 11,
    width: 0.88,
    section: 6,
    item: 'Campbell’s Cream of Mushroom Soup',
    size: '10.5 oz can',
  },
  A15: {
    x: 744,
    z: 721.2,
    px: 736,
    pz: 729,
    angle: 45,
    count: 8,
    width: 1.21,
    color: '#5024a5',
    section: 15,
    item: 'Magic Spoon Cocoa Protein Cereal',
    size: '7 oz',
  },
}

export const aisleMap = []
function mark(code, department, x, z, dx = 0, dz = 8, title = department) {
  const exact = pins[code]
  aisleMap.push({
    code,
    department,
    x,
    z,
    title,
    px: x + dx,
    pz: z + dz,
    angle: (Math.atan2(-dx, dz) * 180) / Math.PI,
    ...exact,
  })
}
for (const r of groceryRuns) mark(r.code, r.department, r.kind === 'cold' ? 670 : 665, r.z, -13, 0, r.title)
mark('A10', 'Grocery', 695, 766, 0, -7, 'Soup')
mark('A29', 'Dairy', 656, 570, 0, 8, 'Refrigerated drinks')
mark('A31', 'Meat & Seafood', 804, 792, -12, 0)
mark('AC1', 'Meat & Seafood', 788, 831, -9, 0)
mark('AC3', 'Deli counter', 788, 690, -9, 0)
mark('AC5', 'Dairy', 768, 585, 0, 9)

// Lay out other numbered banks in the same order as the phone. An empty
// code keeps a visible shelf whose number was occluded on the map.
export const banks = []
function bank(vertical, department, kind, codes, from, to, start, end, h = 10.7, reverse = false) {
  const values = codes.split(' ')
  values.forEach((code, i) => {
    const mid = from + ((to - from) * i) / Math.max(1, values.length - 1)
    const center = (start + end) / 2
    const x = vertical ? mid : center,
      z = vertical ? center : mid
    banks.push({ code, department, kind, vertical, x, z, length: end - start, h })
    if (code === '-') return
    const at = reverse ? start + 3 : end - 3,
      step = reverse ? -11 : 11
    mark(code, department, vertical ? mid : at, vertical ? at : mid, vertical ? 0 : step, vertical ? step : 0)
  })
}
bank(true, 'Sports', 'sports', 'L27 L25 L23 L21 L19 L17 L15', 135, 210, 580, 657)
bank(true, 'Toys', 'toys', 'L13 L11 - L7 L5 - L1', 227, 306, 580, 657)
bank(true, 'Electronics', 'tech', 'K19 K17 K15 K13 K11', 318, 361, 585, 657, 8)
bank(true, 'Electronics', 'tech', 'K9 K7 K5 K3', 376, 418, 585, 657, 8)
bank(true, 'Arts & Crafts', 'crafts', 'J29 J27 J25', 431, 458, 581, 657)
bank(true, 'Clearance', 'clearance', 'J23', 478, 478, 581, 657)
bank(true, 'Shoes', 'shoes', 'J21 J19 J17 J15 J13 J11', 491, 546, 581, 657)
bank(true, 'Pets', 'pets', 'J9 J7 J5', 560, 594, 581, 657)
bank(true, 'Cleaning', 'detergent', 'J3 J1', 610, 626, 581, 657)
bank(false, 'Auto', 'auto', 'I29 I27 I25 I23 I21', 675, 724, 132, 174)
bank(false, 'Hardware', 'tools', 'I19 I17 I15 I13 I11 I9', 737, 800, 132, 174)
bank(false, 'Paint', 'paint', 'I7 I5 I3 I1', 813, 856, 132, 174)
bank(true, 'Laundry', 'laundry', 'H53 H51 H49 H47 H45 H43', 199, 266, 681, 712, 10.7, true)
bank(true, 'Furniture', 'furniture', 'H41 H39 H37 H35 H33', 283, 335, 681, 712, 10.7, true)
bank(false, 'Bath & Shower', 'bath', '- -', 722, 736, 196, 267, 8)
bank(false, 'Bedding', 'home', '- - -', 750, 779, 196, 267, 8)
bank(false, 'Kitchen', 'kitchen', 'H31 H29 H27 H25 H23', 722, 779, 278, 339, 8)
bank(true, 'Home', 'home', '- - - - - -', 199, 266, 790, 819, 8)
bank(true, 'Kitchen', 'kitchen', '- - - - -', 283, 335, 790, 819, 8)
bank(true, 'Personal Care', 'personal', 'H21 H19 H17 H15 H13 H11', 199, 265, 829, 860, 8)
bank(true, 'Beauty', 'beauty', 'H9 H7 H5 H3 H1', 281, 334, 829, 860, 8)
bank(true, 'Health', 'health', 'G11 G9 G7 G5 G3 G1', 278, 340, 884, 910, 8, true)
bank(false, 'Office Supplies', 'office', 'F27 F25 F23 F21 F19', 683, 737, 364, 400)
bank(false, 'Party Supplies', 'party', '- F15 F13 F11 F9 F7', 750, 813, 364, 400)
bank(true, 'Seasonal', 'seasonal', 'F5 F3 F1', 367, 397, 824, 888)
bank(false, 'Baby', 'baby', 'E1 E3 E5 E7', 684, 728, 592, 635, 8)
mark('D31', 'Men', 629, 753, 9, 0)
// Rear runs follow the breaks in the enlarged Sports, Electronics and J maps.
// A common back plane leaves a clear passage to all the aisle ends.
export const backWall = [
  [126, 215, 'sports'],
  [216, 305, 'toys', 'L29', 292, 'Toys'],
  [310, 353, 'tech'],
  [361, 429, 'tech', 'K21', 425, 'Electronics'],
  [430, 454, 'crafts', 'J31', 450, 'Arts & Crafts'],
  [470, 489, 'clearance'],
  [490, 550, 'shoes'],
  [551, 591, 'pets'],
  [597, 636, 'detergent'],
].map(([left, right, kind, code, x, department]) => {
  if (code) {
    mark(code, department, x, 568, -10, 9)
  }
  return { left, right, kind, code, x }
})
mark('I31', 'Paint', 126, 857, 3, 9)
function line(prefix, dept, nums, x1, x2, z, dz) {
  nums.forEach((n, i) => mark(prefix + n, dept, x1 + ((x2 - x1) * i) / Math.max(1, nums.length - 1), z, 0, dz))
}
line('E', 'Girls', [29, 27, 25, 23, 21], 415, 477, 685, -10)
line('E', 'Baby', [19, 17, 15, 13], 496, 546, 685, -10)
bank(true, 'Baby', 'baby', 'E11 E9', 562, 581, 683, 731, 8, true)
line('D', 'Boys', [29, 27, 25, 23], 421, 478, 796, 9)
line('D', 'Men', [17, 15, 13, 11, 9, 7, 5, 3, 1], 502, 630, 796, 9)
line('C', 'Intimates', [35, 33, 31, 29, 27, 25, 23, 21, 19, 17], 415, 537, 816, -10)
line('C', 'Jewelry', [15, 13, 11, 9, 7, 5, 3, 1], 550, 630, 816, -10)
mark('C37', 'Jewelry', 630, 848, 7, 0)
line('B', 'Women', [27, 25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1], 420, 630, 876, 12)
mark('B29', 'Women', 630, 853, 7, 0)
for (const [n, x, z] of [
  [1, 101, 834],
  [3, 101, 914],
  [5, 83, 914],
  [7, 119, 852],
  [9, 65, 803],
  [11, 119, 910],
  [15, 98, 951],
  [17, 125, 980],
  [19, 188, 1036],
  [21, 165, 980],
])
  mark('Y' + n, 'Garden', x, z, [15, 17, 21].includes(n) ? 0 : 9, [15, 17, 21].includes(n) ? 7 : 0)
for (const [code, x, z] of [
  ['AP1', 666, 890],
  ['AP3', 678, 905],
  ['AP5', 696, 872],
  ['AP7', 704, 890],
  ['AP9', 729, 890],
  ['AP11', 746, 900],
  ['AB1', 758, 908],
  ['AB3', 781, 890],
  ['AB5', 782, 908],
  ['AB7', 805, 908],
])
  mark(code, 'Fresh Produce', x, z, 0, 10)
mark('RX1', 'Pharmacy', 307, 948, 0, -12)
mark('V1', 'Vision Center', 322, 988, 24, 0)
for (const [n, x, z] of [
  [35, 387, 934],
  [33, 417, 926],
  [31, 487, 918],
  [29, 425, 959],
  [27, 452, 957],
  [25, 464, 957],
  [23, 476, 957],
  [21, 488, 957],
])
  mark('Z' + n, n >= 29 ? 'Self checkout' : 'Checkout', x, z, 0, 13)
