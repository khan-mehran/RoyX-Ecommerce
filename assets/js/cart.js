/* ============================================================
   ROYX — CART SYSTEM (localStorage)
   ============================================================ */

const SurmeenCart = (() => {
  const KEY = 'royx-cart';
  let items = [];

  /* ---------- INTERNAL ---------- */
  function load() { items = JSON.parse(localStorage.getItem(KEY) || '[]'); }
  function save() { localStorage.setItem(KEY, JSON.stringify(items)); }

  /* ---------- TOAST ---------- */
  function showToast(msg, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle', warn: 'fa-exclamation-circle' };
    const toast = document.createElement('div');
    toast.className = 'toast enter';
    toast.innerHTML = `
      <i class="fas ${icons[type] || icons.success} toast-icon"></i>
      <div class="toast-msg">${msg}</div>
      <i class="fas fa-times toast-close" onclick="this.parentElement.remove()"></i>
    `;

    container.appendChild(toast);

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(toast, { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.4)' });
    }

    setTimeout(() => {
      if (typeof gsap !== 'undefined') {
        gsap.to(toast, { x: 120, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => toast.remove() });
      } else {
        toast.remove();
      }
    }, 3500);
  }

  /* ---------- BADGE ---------- */
  function updateBadge() {
    document.querySelectorAll('.cart-badge').forEach(badge => {
      const count = SurmeenCart.count();
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';

      if (typeof gsap !== 'undefined') {
        gsap.fromTo(badge, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      }
    });
  }

  /* ---------- PUBLIC API ---------- */
  return {
    init() { load(); updateBadge(); },

    add(product) {
      load();
      const key = `${product.id}-${product.size || 'default'}-${product.color || 'default'}`;
      const existing = items.find(i => i._key === key);

      if (existing) {
        existing.qty = Math.min(existing.qty + 1, 10);
        showToast(`Quantity updated — ${product.name}`, 'success');
      } else {
        items.push({ ...product, qty: 1, _key: key, addedAt: Date.now() });
        showToast(`${product.name} added to cart!`, 'success');
      }

      save();
      updateBadge();
    },

    remove(key) {
      load();
      const item = items.find(i => i._key === key);
      if (item) showToast(`${item.name} removed`, 'info');
      items = items.filter(i => i._key !== key);
      save();
      updateBadge();
    },

    updateQty(key, qty) {
      load();
      const item = items.find(i => i._key === key);
      if (!item) return;
      if (qty <= 0) { this.remove(key); return; }
      item.qty = Math.min(qty, 10);
      save();
    },

    clear() { items = []; save(); updateBadge(); },

    getItems() { load(); return [...items]; },
    count() { load(); return items.reduce((s, i) => s + i.qty, 0); },
    subtotal() { load(); return items.reduce((s, i) => s + i.price * i.qty, 0); },

    shipping() {
      const sub = this.subtotal();
      return sub >= 10000 ? 0 : 250;
    },

    total() { return this.subtotal() + this.shipping(); },

    applyPromo(code) {
      const codes = { 'ROYX10': 0.1, 'ROYX20': 0.2, 'FREE': 0 };
      const discount = codes[code.toUpperCase()];
      if (discount === undefined) { showToast('Invalid promo code', 'error'); return null; }
      showToast(`Promo applied! ${discount * 100}% off`, 'success');
      return discount;
    },

    addToWishlist(product) {
      const wishlist = JSON.parse(localStorage.getItem('royx-wishlist') || '[]');
      const idx = wishlist.findIndex(i => i.id === product.id);
      if (idx > -1) {
        wishlist.splice(idx, 1);
        showToast(`${product.name} removed from wishlist`, 'info');
        localStorage.setItem('royx-wishlist', JSON.stringify(wishlist));
        return false;
      } else {
        wishlist.push(product);
        showToast(`${product.name} added to wishlist!`, 'success');
        localStorage.setItem('royx-wishlist', JSON.stringify(wishlist));
        return true;
      }
    },

    isWishlisted(id) {
      const wishlist = JSON.parse(localStorage.getItem('royx-wishlist') || '[]');
      return wishlist.some(i => i.id === id);
    },

    formatPrice(n) { return `Rs. ${n.toLocaleString('en-PK')}`; }
  };
})();

/* ------- PRODUCT DATA ------- */
const PRODUCTS = [
  { id: 1,  name: 'Surmeen Signature Classic',     category: 'premium',     price: 4500,  originalPrice: 8000,  rating: 4.8, reviews: 124, badge: 'SALE',    badgeClass: 'badge-sale',
    img: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&h=750&fit=crop&q=80' },
  { id: 2,  name: 'Surmeen Elite Series',          category: 'limited',     price: 6500,  originalPrice: 12000, rating: 4.9, reviews: 89,  badge: 'NEW',     badgeClass: 'badge-new',
    img: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&h=750&fit=crop&q=80' },
  { id: 3,  name: 'Surmeen Heritage Collection',   category: 'classic',     price: 3500,  originalPrice: 6000,  rating: 4.7, reviews: 203, badge: 'SALE',    badgeClass: 'badge-sale',
    img: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=750&fit=crop&q=80' },
  { id: 4,  name: 'Surmeen Combo Set Premium',     category: 'combo',       price: 8000,  originalPrice: 15000, rating: 5.0, reviews: 56,  badge: 'HOT',     badgeClass: 'badge-hot',
    img: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=750&fit=crop&q=80' },
  { id: 5,  name: 'Surmeen Limited Edition Black', category: 'limited',     price: 9500,  originalPrice: 18000, rating: 4.9, reviews: 42,  badge: 'LIMITED', badgeClass: 'badge-limited',
    img: 'https://images.unsplash.com/photo-1543087903-1ac2364a7672?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=750&fit=crop&q=80' },
  { id: 6,  name: 'Surmeen Classic Series Pro',    category: 'classic',     price: 2800,  originalPrice: 5000,  rating: 4.6, reviews: 318, badge: 'SALE',    badgeClass: 'badge-sale',
    img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=750&fit=crop&q=80' },
  { id: 7,  name: 'Surmeen Seasonal Collection',   category: 'seasonal',    price: 3200,  originalPrice: 5500,  rating: 4.7, reviews: 175, badge: 'NEW',     badgeClass: 'badge-new',
    img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&h=750&fit=crop&q=80' },
  { id: 8,  name: 'Surmeen Accessories Bundle',    category: 'accessories', price: 1500,  originalPrice: 3000,  rating: 4.5, reviews: 256, badge: 'SALE',    badgeClass: 'badge-sale',
    img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=600&h=750&fit=crop&q=80' },
  { id: 9,  name: 'Surmeen Gold Edition',          category: 'premium',     price: 11000, originalPrice: 20000, rating: 5.0, reviews: 33,  badge: 'LIMITED', badgeClass: 'badge-limited',
    img: 'https://images.unsplash.com/photo-1614676471928-2ed0ad1061a4?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=750&fit=crop&q=80' },
  { id: 10, name: 'Surmeen Signature Blue',        category: 'premium',     price: 5200,  originalPrice: 9000,  rating: 4.8, reviews: 97,  badge: 'NEW',     badgeClass: 'badge-new',
    img: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&h=750&fit=crop&q=80' },
  { id: 11, name: 'Surmeen Essential Combo',       category: 'combo',       price: 5500,  originalPrice: 10000, rating: 4.7, reviews: 142, badge: 'HOT',     badgeClass: 'badge-hot',
    img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=750&fit=crop&q=80' },
  { id: 12, name: 'Surmeen Winter Collection',     category: 'seasonal',    price: 4200,  originalPrice: 7500,  rating: 4.6, reviews: 88,  badge: 'NEW',     badgeClass: 'badge-new',
    img: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&h=750&fit=crop&q=80',
    imgAlt: 'https://images.unsplash.com/photo-1543087903-1ac2364a7672?w=600&h=750&fit=crop&q=80' },
];

/* ------- RENDER HELPERS ------- */
function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function renderProductCard(p) {
  const discount = Math.round((1 - p.price / p.originalPrice) * 100);
  return `
  <div class="product-card" data-id="${p.id}" data-category="${p.category}">
    <div class="product-img-wrap">
      <img class="product-img" src="${p.img}" alt="${p.name}" />
      <img class="product-img-hover" src="${p.imgAlt}" alt="${p.name} alt" />
      <span class="product-badge ${p.badgeClass}">${p.badge}</span>
      <button class="product-wishlist ${SurmeenCart.isWishlisted(p.id) ? 'active' : ''}" data-id="${p.id}" aria-label="Wishlist">
        <i class="fas fa-heart"></i>
      </button>
      <div class="quick-view-btn" data-id="${p.id}">Quick View &nbsp;↗</div>
    </div>
    <div class="product-info">
      <div class="product-name">${p.name}</div>
      <div class="product-rating">
        <span class="stars">${renderStars(p.rating)}</span>
        <span class="rating-count">(${p.reviews})</span>
      </div>
      <div class="product-price">
        <span class="price-sale">Rs. ${p.price.toLocaleString()}</span>
        <span class="price-original">Rs. ${p.originalPrice.toLocaleString()}</span>
        <span class="price-discount">-${discount}%</span>
      </div>
      <button class="product-add-btn" data-id="${p.id}">
        <i class="fas fa-shopping-bag"></i> Add to Cart
      </button>
    </div>
  </div>`;
}

/* ------- ADMIN PRODUCT SYNC ------- */
// Admin can override PRODUCTS via localStorage; the site reads admin products if available
function getActiveProducts() {
  try {
    const adminSaved = localStorage.getItem('royx-admin-products');
    if (adminSaved) {
      const parsed = JSON.parse(adminSaved);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch(e) {}
  return PRODUCTS;
}

/* ------- ORDER HELPERS ------- */
function saveOrder(orderData) {
  try {
    const orders = JSON.parse(localStorage.getItem('royx-orders') || '[]');
    const order = {
      id: 'ORX-' + Date.now(),
      createdAt: Date.now(),
      date: new Date().toLocaleDateString('en-PK'),
      status: 'pending',
      ...orderData
    };
    orders.unshift(order);
    localStorage.setItem('royx-orders', JSON.stringify(orders));
    return order;
  } catch(e) { return null; }
}

/* ------- PRODUCT GRID INIT ------- */
function initProductGrids() {
  const activeProducts = getActiveProducts();

  document.querySelectorAll('[data-products]').forEach(grid => {
    const category  = grid.getAttribute('data-products');
    const limit     = parseInt(grid.getAttribute('data-limit') || '4');
    const sorted    = grid.getAttribute('data-sort');

    let list = category === 'all' ? activeProducts : activeProducts.filter(p => p.category === category);
    if (sorted === 'new')      list = [...list].filter(p => p.badge === 'NEW' || p.badge === 'HOT');
    if (sorted === 'sale')     list = [...list].filter(p => p.badge === 'SALE');
    if (sorted === 'top')      list = [...list].sort((a, b) => b.rating - a.rating);
    if (sorted === 'popular')  list = [...list].sort((a, b) => b.reviews - a.reviews);

    grid.innerHTML = list.slice(0, limit).map(renderProductCard).join('');
    attachCardListeners(grid);
  });
}

function attachCardListeners(container) {
  container.querySelectorAll('.product-add-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id'));
      const product = PRODUCTS.find(p => p.id === id);
      if (product) SurmeenCart.add(product);
    });
  });

  container.querySelectorAll('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id'));
      const product = PRODUCTS.find(p => p.id === id);
      if (product) {
        const added = SurmeenCart.addToWishlist(product);
        btn.classList.toggle('active', added);
      }
    });
  });

  container.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-id');
      window.location.href = `product.html?id=${id}`;
    });
  });
}
