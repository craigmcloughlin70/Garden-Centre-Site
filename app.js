// Utility: currency
const formatCurrency = (n) => `$${Number(n).toFixed(2)}`;

// Year in footer
document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());

// CART (localStorage-backed)
const CART_KEY = 'gl_cart';
const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');
const setCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));
const refreshCartCount = () => {
  const count = getCart().reduce((sum, i) => sum + i.qty, 0);
  const el = document.getElementById('cart-count');
  if (el) el.textContent = count;
};
refreshCartCount();

const addToCart = (item) => {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === item.id);
  if (idx > -1) cart[idx].qty += 1;
  else cart.push({...item, qty: 1});
  setCart(cart);
  refreshCartCount();
};

// Bind add-to-cart buttons (homepage and products)
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    addToCart({
      id: btn.dataset.id,
      name: btn.dataset.name,
      price: Number(btn.dataset.price)
    });
  });
});

// DEMO PRODUCT DATA
const PRODUCTS = [
  {id:'p1', name:'Red Rose Bush', price:24.95, category:'plants', img:'images/roses.jpg'},
  {id:'p2', name:'Premium Potting Mix 25L', price:12.50, category:'soil', img:'images/potting-mix.jpg'},
  {id:'p3', name:'Garden Tool Set', price:39.00, category:'tools', img:'images/garden-tools.jpg'},
  {id:'p4', name:'Lavender (English)', price:9.95, category:'plants', img:'images/lavender.jpg'},
  {id:'p5', name:'Terracotta Pot 30cm', price:18.00, category:'pots', img:'images/terracotta-pot.jpg'},
  {id:'p6', name:'Seed Pack: Native Wildflower', price:4.50, category:'seeds', img:'images/wildflower-seeds.jpg'},
  {id:'p7', name:'Slow-Release Fertiliser 5kg', price:22.00, category:'care', img:'images/fertiliser.jpg'},
  {id:'p8', name:'Compost 40L', price:10.00, category:'soil', img:'images/compost.jpg'}
];

// PRODUCTS PAGE: render grid + filters
const productsGrid = document.getElementById('products-grid');
if (productsGrid) {
  const searchEl = document.getElementById('search');
  const categoryEl = document.getElementById('category');
  const sortEl = document.getElementById('sort');

  const render = () => {
    const term = (searchEl.value || '').toLowerCase();
    const cat = categoryEl.value;
    const sort = sortEl.value;

    let list = PRODUCTS.filter(p =>
      (cat === 'all' || p.category === cat) &&
      (p.name.toLowerCase().includes(term))
    );

    if (sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
    else if (sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
    else if (sort === 'name-asc') list.sort((a,b)=>a.name.localeCompare(b.name));

    productsGrid.innerHTML = list.map(p => `
      <article class="card">
        <img src="${p.img}" alt="${p.name}" />
        <h3>${p.name}</h3>
        <p class="price">${formatCurrency(p.price)}</p>
        <button class="btn add" data-id="${p.id}">Add to cart</button>
      </article>
    `).join('');

    // bind add events
    productsGrid.querySelectorAll('.add').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = PRODUCTS.find(x => x.id === btn.dataset.id);
        addToCart({id:p.id, name:p.name, price:p.price});
      });
    });
  };

  ['input','change'].forEach(evt => {
    searchEl.addEventListener(evt, render);
    categoryEl.addEventListener(evt, render);
    sortEl.addEventListener(evt, render);
  });

  render();
}

// CART: render items
const cartItemsEl = document.getElementById('cart-items');
const cartSubtotalEl = document.getElementById('cart-subtotal');
if (cartItemsEl && cartSubtotalEl) {
  const renderCart = () => {
    const cart = getCart();
    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
      cartSubtotalEl.textContent = formatCurrency(0);
      return;
    }
    cartItemsEl.innerHTML = cart.map(i => `
      <div class="cart-item">
        <div><strong>${i.name}</strong></div>
        <div class="small">${formatCurrency(i.price)} × ${i.qty}</div>
        <div>
          <button class="btn" data-action="dec" data-id="${i.id}">−</button>
          <button class="btn" data-action="inc" data-id="${i.id}">+</button>
          <button class="btn" data-action="rm" data-id="${i.id}">Remove</button>
        </div>
      </div>
    `).join('');
    const subtotal = cart.reduce((sum,i)=>sum + i.price * i.qty, 0);
    cartSubtotalEl.textContent = formatCurrency(subtotal);

    cartItemsEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        let cart = getCart();
        const idx = cart.findIndex(i => i.id === id);
        if (idx > -1) {
          if (action === 'inc') cart[idx].qty += 1;
          else if (action === 'dec') cart[idx].qty = Math.max(1, cart[idx].qty - 1);
          else if (action === 'rm') cart.splice(idx,1);
          setCart(cart);
          refreshCartCount();
          renderCart();
        }
      });
    });
  };

  renderCart();

  const clearBtn = document.getElementById('clear-cart');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    setCart([]);
    refreshCartCount();
    renderCart();
  });

  const checkoutBtn = document.getElementById('checkout');
  if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
    alert('Demo checkout. Integrate Stripe, Square, or your POS to accept payments.');
  });
}

// Forms: newsletter, booking, contact
const newsletterForm = document.getElementById('newsletter-form');
if (newsletterForm) {
  const email = document.getElementById('newsletter-email');
  const msg = document.getElementById('newsletter-msg');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    msg.textContent = 'Thanks for subscribing! We’ll send you seasonal tips and specials.';
    newsletterForm.reset();
  });
}

const bookingForm = document.getElementById('booking-form');
if (bookingForm) {
  const msg = document.getElementById('booking-msg');
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // Collect data
    const data = Object.fromEntries(new FormData(bookingForm).entries());
    msg.textContent = 'Request received. We’ll contact you within 1 business day.';
    bookingForm.reset();
    // TODO: POST data to your backend or email service
    console.log('Booking request:', data);
  });
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const msg = document.getElementById('contact-msg');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    msg.textContent = 'Message sent. We’ll get back to you shortly.';
    contactForm.reset();
    // TODO: POST to your backend or CRM
  });
}