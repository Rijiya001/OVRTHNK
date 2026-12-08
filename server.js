const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'frontend', 'dist'); // Now serving the React build
const STORE_PATH = path.join(__dirname, 'data', 'store.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' };
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const readStore = () => JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
const writeStore = store => fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
const send = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
const readBody = req => new Promise((resolve, reject) => { let data = ''; req.on('data', chunk => { data += chunk; if (data.length > 1e6) reject(new Error('Request too large')); }); req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('Invalid JSON')); } }); req.on('error', reject); });
const readRawBody = req => new Promise((resolve, reject) => { const chunks = []; let size = 0; req.on('data', chunk => { size += chunk.length; if (size > 20e6) reject(new Error('Upload too large (max 20MB)')); chunks.push(chunk); }); req.on('end', () => resolve(Buffer.concat(chunks))); req.on('error', reject); });

function parseMultipart(buffer, boundary) {
  const files = [];
  const sep = Buffer.from('--' + boundary);
  let start = 0;
  while (true) {
    const idx = buffer.indexOf(sep, start);
    if (idx === -1) break;
    const nextIdx = buffer.indexOf(sep, idx + sep.length);
    if (nextIdx === -1) break;
    const part = buffer.slice(idx + sep.length, nextIdx);
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) { start = nextIdx; continue; }
    const header = part.slice(0, headerEnd).toString();
    const body = part.slice(headerEnd + 4, part.length - 2); // strip trailing \r\n
    const fnMatch = header.match(/filename="([^"]+)"/);
    const ctMatch = header.match(/Content-Type:\s*(\S+)/i);
    if (fnMatch && ctMatch) {
      files.push({ filename: fnMatch[1], contentType: ctMatch[1], data: body });
    }
    start = nextIdx;
  }
  return files;
}
const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ''));
const clean = value => String(value || '').trim().replace(/[<>]/g, '');

async function api(req, res, url) {
  // CORS for development (so Vite on 5173 can talk to Node on 3000)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.writeHead(200); return res.end(); }

  if (req.method === 'GET' && url.pathname === '/api/products') {
    return send(res, 200, { products: readStore().products.map(({ inventory, ...product }) => ({ ...product, inventory, available: inventory > 0 })) });
  }

  // Auth Routes
  if (req.method === 'POST' && url.pathname === '/api/auth/login') {
    try {
      const { email, password } = await readBody(req);
      const store = readStore();
      const user = store.users.find(u => u.email === email && u.password === password);
      if (!user) return send(res, 401, { error: 'Invalid email or password.' });
      return send(res, 200, { user: { id: user.id, name: user.name, email: user.email, role: user.role, wishlist: user.wishlist || [] } });
    } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/register') {
    try {
      const { name, email, password } = await readBody(req);
      const store = readStore();
      if (store.users.some(u => u.email === email)) return send(res, 409, { error: 'Email already exists.' });
      const newUser = { id: Date.now(), name, email, password, role: 'user', wishlist: [] };
      store.users.push(newUser);
      writeStore(store);
      return send(res, 201, { user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, wishlist: newUser.wishlist } });
    } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  }

  // Admin Routes
  if (req.method === 'GET' && url.pathname === '/api/admin/data') {
    const store = readStore();
    return send(res, 200, {
      products: store.products,
      orders: store.orders,
      users: store.users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role }))
    });
  }

  if (req.method === 'PUT' && url.pathname.startsWith('/api/admin/products/')) {
    try {
      const parts = url.pathname.split('/');
      const productId = Number(parts[4]);
      const { price, discount } = await readBody(req);
      const store = readStore();
      const product = store.products.find(p => p.id === productId);
      
      if (!product) return send(res, 404, { error: 'Product not found' });
      
      if (price !== undefined) product.price = Number(price);
      if (discount !== undefined) {
        product.discount = Number(discount);
        // Calculate new price based on discount if desired, or just store discount
      }
      
      writeStore(store);
      return send(res, 200, { product });
    } catch (e) {
      return send(res, 400, { error: 'Bad request' });
    }
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/admin/products/')) {
    try {
      const parts = url.pathname.split('/');
      const productId = Number(parts[4]);
      const store = readStore();
      
      const idx = store.products.findIndex(p => p.id === productId);
      if (idx === -1) return send(res, 404, { error: 'Product not found' });
      
      store.products.splice(idx, 1);
      writeStore(store);
      return send(res, 200, { message: 'Product deleted' });
    } catch (e) {
      return send(res, 400, { error: 'Bad request' });
    }
  }

  // User Profile
  if (req.method === 'GET' && url.pathname.startsWith('/api/user/profile/')) {
    const parts = url.pathname.split('/');
    const userId = Number(parts[4]);
    if (parts.length === 5 && parts[3] === 'profile') {
      const store = readStore();
      const user = store.users.find(u => u.id === userId);
      if (!user) return send(res, 404, { error: 'User not found' });
      // Find orders for this user by email
      const userOrders = store.orders.filter(o => o.customer.email === user.email);
      // Fetch wishlist products
      const wishlistProducts = store.products.filter(p => (user.wishlist || []).includes(p.id));
      return send(res, 200, { user: { ...user, password: undefined }, orders: userOrders, wishlistProducts });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/user/wishlist') {
    try {
      const { userId, productId } = await readBody(req);
      const store = readStore();
      const user = store.users.find(u => u.id === userId);
      if (!user) return send(res, 404, { error: 'User not found' });
      user.wishlist = user.wishlist || [];
      if (user.wishlist.includes(productId)) {
        user.wishlist = user.wishlist.filter(id => id !== productId);
      } else {
        user.wishlist.push(productId);
      }
      writeStore(store);
      return send(res, 200, { wishlist: user.wishlist });
    } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  }

  // Orders
  if (req.method === 'POST' && url.pathname === '/api/orders') {
    try {
      const { customer = {}, items, paymentMethod } = await readBody(req);
      const name = clean(customer.name); const email = clean(customer.email).toLowerCase(); const phone = clean(customer.phone); const address = clean(customer.address); const city = clean(customer.city); const pincode = clean(customer.pincode);
      if (!name || !isEmail(email) || !phone || !address || !city || !/^\d{6}$/.test(pincode)) return send(res, 422, { error: 'Please complete all delivery details with a valid 6-digit pincode.' });
      if (!['upi', 'cod'].includes(paymentMethod)) return send(res, 422, { error: 'Choose a payment method.' });
      if (!Array.isArray(items) || items.length === 0) return send(res, 422, { error: 'Your bag is empty.' });
      const store = readStore(); let subtotal = 0; const orderItems = [];
      for (const item of items) {
        const product = store.products.find(p => p.id === Number(item.id)); const qty = Number(item.qty);
        if (!product || !Number.isInteger(qty) || qty < 1) return send(res, 422, { error: 'One of the selected items is unavailable.' });
        if (product.inventory < qty) return send(res, 409, { error: `${product.name} only has ${product.inventory} left.` });
        subtotal += product.price * qty; orderItems.push({ id: product.id, name: product.name, price: product.price, qty, size: clean(item.size) || 'M', image: product.image });
      }
      const shipping = subtotal >= 2000 ? 0 : 99; const reference = `OVR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      orderItems.forEach(item => { store.products.find(product => product.id === item.id).inventory -= item.qty; });
      const order = { reference, createdAt: new Date().toISOString(), status: paymentMethod === 'cod' ? 'confirmed' : 'paid', deliveryStatus: 'Processing', paymentMethod, customer: { name, email, phone, address, city, pincode }, items: orderItems, subtotal, shipping, total: subtotal + shipping };
      store.orders.push(order); writeStore(store);
      return send(res, 201, { order: { reference: order.reference, status: order.status, total: order.total, email: order.customer.email } });
    } catch (error) { return send(res, 400, { error: error.message }); }
  }

  // Profile Update
  if (req.method === 'PUT' && url.pathname.startsWith('/api/user/profile/')) {
    try {
      const parts = url.pathname.split('/');
      const userId = Number(parts[4]);
      const { name, email, password } = await readBody(req);
      const store = readStore();
      const user = store.users.find(u => u.id === userId);
      
      if (!user) return send(res, 404, { error: 'User not found' });
      if (email && email !== user.email && store.users.some(u => u.email === email)) return send(res, 409, { error: 'Email already exists.' });
      
      if (name) user.name = name;
      if (email) user.email = email;
      if (password) user.password = password;
      
      writeStore(store);
      return send(res, 200, { user: { id: user.id, name: user.name, email: user.email, role: user.role, wishlist: user.wishlist } });
    } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  }

  // Image Upload
  if (req.method === 'POST' && url.pathname === '/api/upload') {
    try {
      const ct = req.headers['content-type'] || '';
      const bMatch = ct.match(/boundary=(.+)/);
      if (!bMatch) return send(res, 400, { error: 'Missing multipart boundary' });
      const raw = await readRawBody(req);
      const files = parseMultipart(raw, bMatch[1]);
      if (files.length === 0) return send(res, 400, { error: 'No files uploaded' });
      const urls = [];
      for (const file of files) {
        const ext = path.extname(file.filename).toLowerCase() || '.jpg';
        const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'];
        if (!allowed.includes(ext)) continue;
        const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, name), file.data);
        urls.push(`/uploads/${name}`);
      }
      return send(res, 201, { urls });
    } catch (e) {
      return send(res, 400, { error: e.message || 'Upload failed' });
    }
  }

  // Admin Create Product
  if (req.method === 'POST' && url.pathname === '/api/admin/products') {
    try {
      const body = await readBody(req);
      const name = clean(body.name);
      const category = clean(body.category);
      const color = clean(body.color);
      const tag = clean(body.tag || '');
      const description = clean(body.description);
      const price = Number(body.price);
      const inventory = Number(body.inventory);
      const discount = Number(body.discount || 0);
      const images = Array.isArray(body.images) ? body.images : [];

      if (!name || !category || !price || !color || !description) {
        return send(res, 422, { error: 'Please fill in all required product fields.' });
      }
      if (images.length === 0) {
        return send(res, 422, { error: 'Please upload at least one product image.' });
      }
      if (price <= 0 || inventory < 0) {
        return send(res, 422, { error: 'Price must be positive and inventory cannot be negative.' });
      }

      const store = readStore();
      const newProduct = { id: Date.now(), name, category, price, color, tag, inventory, image: images[0], images, description, discount };
      store.products.push(newProduct);
      writeStore(store);
      return send(res, 201, { product: newProduct });
    } catch (e) {
      return send(res, 400, { error: e.message || 'Bad request' });
    }
  }

  // Admin Order Status Update
  if (req.method === 'PUT' && url.pathname.startsWith('/api/admin/orders/')) {
    try {
      const parts = url.pathname.split('/');
      const reference = parts[4];
      const { deliveryStatus } = await readBody(req);
      const store = readStore();
      const order = store.orders.find(o => o.reference === reference);
      
      if (!order) return send(res, 404, { error: 'Order not found' });
      if (deliveryStatus) order.deliveryStatus = deliveryStatus;
      
      writeStore(store);
      return send(res, 200, { order });
    } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  }

  // Newsletter
  if (req.method === 'POST' && url.pathname === '/api/newsletter') {
    try {
      const { email } = await readBody(req);
      if (!isEmail(email)) return send(res, 422, { error: 'Please enter a valid email address.' });
      const store = readStore(); const normalized = email.toLowerCase().trim();
      if (!store.subscribers.some(entry => entry.email === normalized)) { store.subscribers.push({ email: normalized, subscribedAt: new Date().toISOString() }); writeStore(store); }
      return send(res, 201, { message: 'You’re on the list — welcome in.' });
    } catch (error) { return send(res, 400, { error: error.message }); }
  }

  return send(res, 404, { error: 'Not found.' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) return api(req, res, url);

  // Serve uploaded images
  if (url.pathname.startsWith('/uploads/')) {
    const fileName = decodeURIComponent(url.pathname.replace(/^\/uploads\//, ''));
    const filePath = path.resolve(UPLOADS_DIR, fileName);
    if (!filePath.startsWith(UPLOADS_DIR) || !fs.existsSync(filePath)) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=86400' });
    return fs.createReadStream(filePath).pipe(res);
  }
  
  // SPA Routing: If not found, serve index.html (for React Router)
  let requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  let filePath = path.resolve(ROOT, requested);
  
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { 
    // Fallback to index.html for SPA
    filePath = path.resolve(ROOT, 'index.html');
    if (!fs.existsSync(filePath)) {
      res.writeHead(404); return res.end('Frontend build not found');
    }
  }
  
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' }); fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => console.log(`OVRTHNK API is running at http://localhost:${PORT}`));
