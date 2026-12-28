import { byCode, nearest } from './departments.js'
import { columns, rows } from './merchandise.js'
import { fruit, breads } from './fresh.js'
import { names as plants } from './garden.js'

// The same artwork tiles recur on different racks. Identify the item by the
// tile on the intersected instance and its location by the rack it came from.
const stock = [
  'Honey oats cereal|Berry granola|Rolled oats|Chocolate puffs cereal|Potato chips|Barbecue chips|Tortilla chips|Chocolate chip cookies',
  'Penne rigate|Mac & cheese|Tomato sauce|Olive oil|Whole milk|Peach juice|Strawberry yogurt|Pepperoni pizza',
  'Cola|Lemon lime soda|Orange soda|Mineral water|Lager|Craft beer|Wine|Apple cider',
  'Cream of mushroom soup|Sweet corn|Kidney beans|Coffee|Toilet paper|Paper towels|Lavender detergent|Citrus detergent',
  'Cordless drill|Motor oil|||Building blocks|Monster truck||',
  'Cotton sheets|Quilted pillow|||Headphones|Computer mouse||',
  'Kitten food|Dog food|||Shampoo|Body wash||',
  'Toothpaste|Mouthwash|||Beef steak|Chicken breasts|Ground beef|Salmon fillets',
  'Whole milk|2% milk|Fat free milk|Chocolate milk|Lactose free milk|Vanilla almond milk|Oat milk|Orange juice',
  'Blueberry Greek yogurt|Strawberry yogurt|Sour cream|Butter spread|Honey ham|Oven roasted turkey|Roast beef|Smoked chicken',
  'Frozen broccoli florets|Strawberry ice cream|Frozen waffles|French fries|All-purpose flour|Cane sugar|Long grain rice|Black beans',
  'Diapers|Baby wipes|Infant formula|Baby cereal|Basketball|Camping lantern|Craft paints|Running shoes',
  'Lined notebooks|Party balloons|Towel set|Frying pan|Interior wall paint|Laundry basket|Cosmetics kit|Office chair',
  'Dinnerware set|Food storage containers|Saucepan|Coffee mugs|Screwdriver kit|Tape measure|LED light bulbs|Wiper blades',
  'Notebook paper|Pencils|Party plates|Birthday candles|Comforter|Shower curtain|Desk|Clothing hangers',
  'Yarn|Canvas sneakers|Hiking boots|School glue|First aid kit|Multivitamins|Gift wrap|Scented candle',
].flatMap((row) => row.split('|'))
const clothing = [
  'Denim shirt',
  'Plaid flannel shirt',
  'Olive work shirt',
  'Checked shirt',
  'Sunset T-shirt',
  'Forest T-shirt',
  'Orange T-shirt',
  'Eagle T-shirt',
  'Floral dress',
  'Striped T-shirt',
  'Henley shirt',
  'Lavender dress',
  'Blue jeans',
  'Light wash jeans',
  'Tan chinos',
  'Black jeans',
]
const soils = ['Potting mix', 'Garden soil', 'Red mulch', 'Cactus & citrus mix']
const greens = ['Bell peppers', 'Mushrooms', 'Organic greens', 'Salad kit', 'Fresh greens']

function product({ object, instanceId: i, point }) {
  const { name, material, geometry } = object
  if (material.userData.chilled) return { item: material.userData.chilled, d: byCode.get('A1') }
  const { cell, swatch } = geometry.attributes
  const pin =
    name === 'punchBottle'
      ? 'A29'
      : name.startsWith('pin-')
        ? name.slice(4)
        : material.name.startsWith('carton')
          ? material.name.slice(6)
          : null
  if (pin) {
    const d = byCode.get(pin)
    return { item: d.item, d }
  }
  const area = nearest(point.x, point.z)
  const d = byCode.get(object.userData.aisles?.[i]) || area.parent || area
  let item
  if (cell) item = stock[(rows - 1 - cell.getY(i)) * columns + cell.getX(i)]
  else if (swatch) item = clothing[(3 - swatch.getY(i)) * 4 + swatch.getX(i)]
  else if (material.userData.stockId != null) item = stock[material.userData.stockId]
  else if (material.name === 'screen') item = 'TV'
  else if (
    point.x > 812 &&
    point.z > 856 &&
    point.z < 918 &&
    ['appleBag', 'round', 'rounded', 'orb'].includes(name)
  )
    item = greens[Math.round((point.z - 863) / 12)]
  else if (name.startsWith('fruit')) item = fruit[Number(name.slice(5))]
  else if (name.startsWith('bread'))
    item = d.name === 'Deli' ? 'Rotisserie chicken' : breads[Number(name.slice(5)) - 8]
  else if (name === 'appleBag' || name === 'bagHandle') item = 'Gala apples'
  else if (name === 'avocadoStem' || name === 'avocadoSticker') item = fruit[4]
  else if (name === 'pumpkin') item = 'Pumpkins'
  else if (name.startsWith('flora')) item = plants[Number(name.slice(5))]
  else if (name.startsWith('mix')) item = soils[Number(name.slice(3))]
  else if (name === 'planter') item = 'Planter'
  if (!item) return null
  return { item, d }
}

// Raycast only on a tap. Include opaque store fixtures so walls and shelf
// backs stop a pick, but let shoppers select packages behind freezer glass.
export function productPicker(scene) {
  const fixtures = scene.children.filter(
    (mesh) =>
      mesh.isInstancedMesh &&
      (!mesh.material.transparent || mesh.name === 'appleBag' || mesh.name.startsWith('flora')),
  )
  return (ray) => {
    const hits = ray.intersectObjects(
      fixtures.filter((m) => m.visible),
      false,
    )
    for (const hit of hits) {
      // Printed labels sit just in front of some packages.
      if (hit.distance > hits[0].distance + 0.24) break
      const result = product(hit)
      if (result) return result
      if (hit.object.name !== 'plane' && hit.object.name !== 'post') break
    }
    return null
  }
}
