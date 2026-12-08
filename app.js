const products = [
  { id: 1, name: 'The Boxy Tee', category: 'Tops', price: 899, color: 'Cloud', tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=800&q=85', description: 'A heavyweight everyday tee with a relaxed shoulder and an easy, boxy cut.' },
  { id: 2, name: 'Easy Denim', category: 'Bottoms', price: 1899, color: 'Washed blue', tag: 'New', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85', description: 'Loose through the leg, grounded at the waist. The pair you reach for without thinking.' },
  { id: 3, name: 'The Overshirt', category: 'Layers', price: 1699, color: 'Deep olive', tag: '', image: 'https://images.unsplash.com/photo-1496217590455-aa63a8350eea?auto=format&fit=crop&w=800&q=85', description: 'Cut from soft twill with room for a tee underneath. Layer it, live in it.' },
  { id: 4, name: 'Wide Leg Trouser', category: 'Bottoms', price: 1799, color: 'Stone', tag: 'New', image: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=800&q=85', description: 'An effortless wide-leg shape in a light, softly structured cotton blend.' },
  { id: 5, name: 'Soft Rib Tank', category: 'Tops', price: 699, color: 'Ecru', tag: '', image: 'https://images.unsplash.com/photo-1616006897093-5e4635c0de35?auto=format&fit=crop&w=800&q=85', description: 'A close-fitting ribbed tank with a slightly cropped, considered length.' },
  { id: 6, name: 'Studio Hoodie', category: 'Layers', price: 2199, color: 'Charcoal', tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85', description: 'The just-right hoodie: brushed inside, sculpted hood, dropped shoulder.' },
  { id: 7, name: 'Baggy Jean', category: 'Bottoms', price: 1999, color: 'Faded black', tag: '', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85', description: 'A low-slung, loose-fit jean with a lived-in wash and generous stack.' },
  { id: 8, name: 'Carryall Tote', category: 'Layers', price: 1099, color: 'Natural canvas', tag: '', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85', description: 'A no-fuss everyday tote with a roomy interior and durable canvas body.' }
];

let cart = [];
let activeFilter = 'All';
const grid = document.querySelector('#product-grid');
const count = document.querySelector('#cart-count');
const titleCount = document.querySelector('#cart-title-count');
const cartItems = document.querySelector('#cart-items');
const total = document.querySelector('#cart-total');
const cartPanel = document.querySelector('#cart-panel');
const overlay = document.querySelector('#overlay');
const modal = document.querySelector('#product-modal');

const money = value => `\u20B9${value.toLocaleString('en-IN')}`;
function renderProducts() {
  const shown = products.filter(p => activeFilter === 'All' || p.category === activeFilter);
  grid.innerHTML = shown.map(p => `<article class="product-card"><div class="product-image" data-view="${p.id}"><img src="${p.image}" alt="${p.name} in ${p.color}" />${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}<button class="quick-add" data-add="${p.id}">Add to bag - ${money(p.price)}</button></div><div class="product-info"><div><h3>${p.name}</h3><span>${p.color}</span></div><p>${money(p.price)}</p></div></article>`).join('');
}
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1; else cart.push({ ...product, qty: 1 });
  renderCart(); openCart();
}
function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  count.textContent = itemCount; titleCount.textContent = `(${itemCount})`;
  total.textContent = money(cart.reduce((sum, item) => sum + item.price * item.qty, 0));
  cartItems.innerHTML = cart.length ? cart.map(item => `<div class="cart-item"><img src="${item.image}" alt="${item.name}"/><div><h3>${item.name}</h3><p>${item.color}</p><p>${money(item.price)} x ${item.qty}</p></div><button class="remove-item" data-remove="${item.id}">Remove</button></div>`).join('') : '<p class="empty-cart">Your bag is feeling light.<br />Add something good.</p>';
}
function openCart() { cartPanel.classList.add('open'); overlay.classList.add('show'); cartPanel.setAttribute('aria-hidden', 'false'); }
function closeCart() { cartPanel.classList.remove('open'); overlay.classList.remove('show'); cartPanel.setAttribute('aria-hidden', 'true'); }
function openProduct(id) {
  const p = products.find(product => product.id === id);
  modal.querySelector('#modal-content').innerHTML = `<div class="modal-product"><img src="${p.image}" alt="${p.name}"/><div class="modal-copy"><p class="eyebrow">${p.category}</p><h2>${p.name}</h2><p class="modal-price">${money(p.price)}</p><p class="modal-description">${p.description}</p><p class="size-label">SELECT SIZE</p><div class="size-list"><button class="active">S</button><button>M</button><button>L</button><button>XL</button></div><button class="quick-modal-add" data-add="${p.id}">Add to bag - ${money(p.price)}</button></div></div>`;
  modal.showModal();
}
document.addEventListener('click', event => {
  const add = event.target.closest('[data-add]'); if (add) { addToCart(+add.dataset.add); modal.close(); }
  const view = event.target.closest('[data-view]'); if (view && !event.target.closest('[data-add]')) openProduct(+view.dataset.view);
  const remove = event.target.closest('[data-remove]'); if (remove) { cart = cart.filter(item => item.id !== +remove.dataset.remove); renderCart(); }
  const filter = event.target.closest('[data-filter]'); if (filter) { event.preventDefault(); activeFilter = filter.dataset.filter; document.querySelectorAll('.filter-button').forEach(b => b.classList.toggle('active', b.dataset.filter === activeFilter)); renderProducts(); document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' }); }
});
document.querySelector('.cart-button').addEventListener('click', openCart);
document.querySelector('.close-cart').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
document.querySelector('.search-toggle').addEventListener('click', () => { document.querySelector('#search-bar').classList.add('open'); document.querySelector('#search-input').focus(); });
document.querySelector('.search-close').addEventListener('click', () => document.querySelector('#search-bar').classList.remove('open'));
document.querySelector('#search-input').addEventListener('input', event => { const query = event.target.value.toLowerCase(); grid.querySelectorAll('.product-card').forEach(card => card.style.display = card.textContent.toLowerCase().includes(query) ? '' : 'none'); });
document.querySelector('#newsletter-form').addEventListener('submit', event => { event.preventDefault(); document.querySelector('#form-message').textContent = 'You are on the list - welcome in.'; event.target.reset(); });
document.querySelector('.checkout-button').addEventListener('click', () => { if (cart.length) { alert('Checkout is ready for payment integration.'); } });
renderProducts(); renderCart();

// OVRTHNK storefront API integration and checkout flow.
(() => {
  const rupees = value => `\u20B9${Number(value).toLocaleString('en-IN')}`;
  const checkoutModal = document.querySelector('#checkout-modal');
  const successModal = document.querySelector('#success-modal');
  const checkoutForm = document.querySelector('#checkout-form');
  const checkoutButton = document.querySelector('.checkout-button');
  const newsletterForm = document.querySelector('#newsletter-form');
  document.title = 'OVRTHNK - Modern Essentials';
  document.querySelectorAll('.brand').forEach(brand => { brand.textContent = 'OVRTHNK'; });
  document.querySelector('footer small').textContent = 'Copyright 2026 OVRTHNK';
  fetch('/api/products').then(response => response.json()).then(data => {
    if (!data.products) return;
    products.splice(0, products.length, ...data.products);
    renderProducts();
  }).catch(() => { grid.insertAdjacentHTML('beforebegin', '<p class="api-note">Store data could not be refreshed. Showing the current edit.</p>'); });
  const cleanCheckoutButton = checkoutButton.cloneNode(true);
  checkoutButton.replaceWith(cleanCheckoutButton);
  cleanCheckoutButton.addEventListener('click', () => { if (cart.length) { closeCart(); renderCheckout(); checkoutModal.showModal(); } });
  document.querySelector('.checkout-close').addEventListener('click', () => checkoutModal.close());
  checkoutModal.addEventListener('click', event => { if (event.target === checkoutModal) checkoutModal.close(); });
  document.querySelector('.done-button').addEventListener('click', () => successModal.close());
  function renderCheckout() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal >= 2000 ? 0 : 99;
    const totalValue = subtotal + shipping;
    document.querySelector('#checkout-items').innerHTML = cart.map(item => `<div class="checkout-item"><img src="${item.image}" alt="${item.name}"><span>${item.name} <small>${item.qty} x ${rupees(item.price)}</small></span></div>`).join('');
    document.querySelector('#summary-subtotal').textContent = rupees(subtotal);
    document.querySelector('#summary-shipping').textContent = shipping ? rupees(shipping) : 'Free';
    document.querySelector('#summary-total').textContent = rupees(totalValue);
    document.querySelector('#checkout-total').textContent = rupees(totalValue);
    document.querySelector('#checkout-error').textContent = '';
  }
  const cleanNewsletterForm = newsletterForm.cloneNode(true);
  newsletterForm.replaceWith(cleanNewsletterForm);
  cleanNewsletterForm.addEventListener('submit', async event => {
    event.preventDefault(); const message = document.querySelector('#form-message');
    const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: new FormData(cleanNewsletterForm).get('email') }) });
    const data = await response.json(); message.textContent = data.message || data.error; if (response.ok) cleanNewsletterForm.reset();
  });
  checkoutForm.addEventListener('submit', async event => {
    event.preventDefault(); const submit = checkoutForm.querySelector('[type="submit"]'); const error = document.querySelector('#checkout-error');
    submit.disabled = true; submit.textContent = 'Processing...'; error.textContent = '';
    const fields = Object.fromEntries(new FormData(checkoutForm));
    try {
      const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer: fields, paymentMethod: fields.paymentMethod, items: cart.map(item => ({ id: item.id, qty: item.qty, size: item.size || 'M' })) }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || 'We could not place your order.');
      checkoutModal.close(); cart.splice(0, cart.length); renderCart(); checkoutForm.reset();
      document.querySelector('#success-text').textContent = `Your order ${data.order.reference} is confirmed. We will send the details to ${data.order.email}.`;
      successModal.showModal();
      fetch('/api/products').then(response => response.json()).then(data => { if (data.products) { products.splice(0, products.length, ...data.products); renderProducts(); } });
    } catch (issue) { error.textContent = issue.message; }
    finally { submit.disabled = false; submit.innerHTML = `Place order <span>${document.querySelector('#checkout-total').textContent}</span>`; }
  });
})();

