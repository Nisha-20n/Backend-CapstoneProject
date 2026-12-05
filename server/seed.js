require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');
const Review = require('./models/Review');
const { slugify } = require('./utils/helpers');

// Self-made product images (no internet needed): emoji + product name on a coloured card
const emojis = {
  'Wireless Headphones': '🎧',
  'Smart Watch': '⌚',
  'Bluetooth Speaker': '🔊',
  'Mechanical Keyboard': '⌨️',
  'Cotton T-Shirt': '👕',
  'Denim Jacket': '🧥',
  'Running Shoes': '👟',
  'Backpack': '🎒',
  'Non-stick Cookware Set': '🍳',
  'Electric Kettle': '☕',
  'Table Lamp': '💡',
  'The Pragmatic Programmer': '📘',
  'Atomic Habits': '📗',
  'Yoga Mat': '🧘',
  'Dumbbell Set': '🏋️',
  'Football': '⚽',
};
const colors = ['#e0e7ff', '#fce7f3', '#dcfce7', '#fef3c7', '#dbeafe', '#ffedd5', '#f3e8ff', '#ccfbf1'];
const img = (name, n) => {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>` +
    `<rect width='100%' height='100%' fill='${colors[n % colors.length]}'/>` +
    `<text x='50%' y='45%' font-size='220' text-anchor='middle' dominant-baseline='middle'>${emojis[name]}</text>` +
    `<text x='50%' y='84%' font-size='38' font-family='Arial' font-weight='bold' text-anchor='middle' fill='#1f2937'>${name}</text>` +
    `</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};
// Real product photos from Pexels (free to use)
const photoIds = {
  'Wireless Headphones': 3394651,
  'Smart Watch': 5081922,
  'Bluetooth Speaker': 374606,
  'Mechanical Keyboard': 671629,
  'Cotton T-Shirt': 11671964,
  'Denim Jacket': 16428589,
  'Running Shoes': 1456705,
  'Backpack': 5322514,
  'Non-stick Cookware Set': 30981355,
  'Electric Kettle': 885452,
  'Table Lamp': 1643280,
  'The Pragmatic Programmer': 1181671,
  'Atomic Habits': 6373305,
  'Yoga Mat': 6752163,
  'Dumbbell Set': 7209145,
  'Football': 30956958,
};
const photo = (name) =>
  `https://images.pexels.com/photos/${photoIds[name]}/pexels-photo-${photoIds[name]}.jpeg?auto=compress&cs=tinysrgb&w=600`;

const categories = ['Electronics', 'Fashion', 'Home & Kitchen', 'Books', 'Sports'];

const products = [
  ['Wireless Headphones', 'Over-ear Bluetooth headphones with deep bass and 30-hour battery life.', 2499, 'Electronics', 25, ['Black', 'White']],
  ['Smart Watch', 'Fitness tracker with heart-rate monitor, sleep tracking and AMOLED display.', 3999, 'Electronics', 15, ['Black', 'Silver']],
  ['Bluetooth Speaker', 'Portable waterproof speaker with 12 hours of playtime.', 1799, 'Electronics', 30, []],
  ['Mechanical Keyboard', 'RGB backlit mechanical keyboard with blue switches.', 2999, 'Electronics', 12, []],
  ['Cotton T-Shirt', 'Soft 100% cotton round-neck t-shirt for everyday wear.', 499, 'Fashion', 80, ['S', 'M', 'L', 'XL']],
  ['Denim Jacket', 'Classic fit denim jacket with button closure.', 1999, 'Fashion', 20, ['M', 'L', 'XL']],
  ['Running Shoes', 'Lightweight breathable running shoes with cushioned sole.', 2199, 'Fashion', 35, ['7', '8', '9', '10']],
  ['Backpack', '25L water-resistant backpack with laptop compartment.', 1299, 'Fashion', 40, []],
  ['Non-stick Cookware Set', '5-piece non-stick cookware set, induction friendly.', 2799, 'Home & Kitchen', 10, []],
  ['Electric Kettle', '1.5L stainless steel electric kettle with auto shut-off.', 899, 'Home & Kitchen', 50, []],
  ['Table Lamp', 'Minimal LED table lamp with 3 brightness modes.', 649, 'Home & Kitchen', 3, []],
  ['The Pragmatic Programmer', 'A classic book on software craftsmanship and career growth.', 599, 'Books', 45, []],
  ['Atomic Habits', 'Practical guide to building good habits and breaking bad ones.', 399, 'Books', 60, []],
  ['Yoga Mat', 'Anti-slip 6mm yoga mat with carry strap.', 699, 'Sports', 55, []],
  ['Dumbbell Set', 'Adjustable dumbbell set, 2 x 10 kg.', 3499, 'Sports', 8, []],
  ['Football', 'Size 5 match football with durable stitching.', 799, 'Sports', 0, []],
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected. Clearing old data...');
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
      Wishlist.deleteMany(),
      Review.deleteMany(),
    ]);

    await User.create({ name: 'Admin User', email: 'admin@shopease.com', password: 'Admin@123', role: 'admin' });
    await User.create({
      name: 'Demo Customer',
      email: 'customer@shopease.com',
      password: 'Customer@123',
      role: 'customer',
      addresses: [
        { fullName: 'Demo Customer', phone: '9876543210', line1: '12 MG Road', city: 'Patna', state: 'Bihar', pincode: '800001' },
      ],
    });

    const cats = await Category.insertMany(categories.map((name) => ({ name, slug: slugify(name) })));
    const catMap = Object.fromEntries(cats.map((c) => [c.name, c._id]));

    await Product.insertMany(
      products.map(([name, description, price, cat, stock, variants], i) => ({
        name,
        description,
        price,
        stock,
        variants,
        category: catMap[cat],
        images: [photo(name), img(name, i)],
      }))
    );

    console.log('Seed complete.');
    console.log('Admin    : admin@shopease.com / Admin@123');
    console.log('Customer : customer@shopease.com / Customer@123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();