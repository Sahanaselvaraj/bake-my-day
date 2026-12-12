/* ============ BAKE MY DAY — 3D cake engine (pure CSS 3D + JS) ============ */

const rupee = n => '₹' + n.toLocaleString('en-IN');

/* ---------- Build a 3D cake ---------- */
function sphere(size, color) {
  const s = document.createElement('div');
  s.className = 'sph';
  [0, 60, 120].forEach(a => {
    const d = document.createElement('div');
    d.style.cssText = `width:${size}px;height:${size}px;left:${-size/2}px;top:${-size/2}px;
      background:radial-gradient(circle at 35% 30%,#fff9,${color} 45%,#0006 130%);transform:rotateY(${a}deg)`;
    s.appendChild(d);
  });
  return s;
}

function buildCake(scene, cfg, scale = 1) {
  scene.innerHTML = '<div class="shadow"></div>';
  const stage = document.createElement('div');
  stage.className = 'stage';
  scene.appendChild(stage);

  const H = cfg.tiers.reduce((a, t) => a + t[1], 0);
  const maxR = Math.max(...cfg.tiers.map(t => t[0]));
  let y = H / 2;                       // bottom of the cake (stage centre is 0)

  // plate
  const plate = document.createElement('div');
  plate.className = 'disc';
  const pr = maxR + 26;
  plate.style.cssText = `width:${pr*2}px;height:${pr*2}px;left:${-pr}px;top:${y - pr + 4}px;
    background:radial-gradient(#fff,#e9dfe6 70%,#cbb8c6);transform:rotateX(90deg)`;
  stage.appendChild(plate);

  let topY = 0;
  cfg.tiers.forEach(([r, h]) => {
    y -= h;
    topY = y;
    const tier = document.createElement('div');
    tier.style.cssText = `position:absolute;left:0;top:${y}px`;
    const N = 30, w = 2 * r * Math.tan(Math.PI / N) + 1.5;
    for (let i = 0; i < N; i++) {
      const f = document.createElement('div');
      f.className = 'face';
      f.style.cssText = `width:${w}px;height:${h}px;left:${-w/2}px;top:0;
        transform:rotateY(${i * 360 / N}deg) translateZ(${r}px);
        background:linear-gradient(${cfg.frost} 0 14px,transparent 14px),
        repeating-linear-gradient(to bottom,${cfg.sponge} 0 15px,${cfg.cream} 15px 21px);
        filter:brightness(${0.78 + 0.22 * Math.abs(Math.cos(i * Math.PI * 2 / N))})`;
      // drips
      if (Math.random() < .55) {
        const d = document.createElement('div');
        d.className = 'drip';
        d.style.cssText = `left:${Math.random() * 40}%;width:${30 + Math.random() * 40}%;height:${14 + Math.random() * h * .5}px;background:${cfg.frost}`;
        f.appendChild(d);
      }
      tier.appendChild(f);
    }
    const top = document.createElement('div');
    top.className = 'disc';
    top.style.cssText = `width:${2*r}px;height:${2*r}px;left:${-r}px;top:${-r}px;
      background:radial-gradient(${cfg.frost},${cfg.frost} 60%,#0003 140%);transform:rotateX(90deg)`;
    tier.appendChild(top);
    stage.appendChild(tier);
  });

  // toppings on the highest tier
  const topR = cfg.tiers[cfg.tiers.length - 1][0];
  const place = (el, x, yy, z) => { el.style.transform = `translate3d(${x}px,${yy}px,${z}px)`; stage.appendChild(el); };
  const pastel = ['#ff9ec4', '#a8e6cf', '#ffe29a', '#c3a6ff', '#ffb38a'];
  const top3 = cfg.top;
  if (top3 && top3 !== 'none') {
    if (top3 === 'candles') {
      [0, 1, 2].forEach(i => {
        const a = i * 2.094, rr = topR * .45;
        const c = document.createElement('div');
        c.className = 'sph';
        [0, 90].forEach(deg => {
          const p = document.createElement('div');
          p.style.cssText = `width:8px;height:34px;left:-4px;top:-34px;border-radius:2px;
            background:repeating-linear-gradient(45deg,#fff 0 6px,#ff4d8d 6px 12px);transform:rotateY(${deg}deg)`;
          c.appendChild(p);
        });
        const fl = document.createElement('div');
        fl.className = 'flame';
        fl.style.cssText = 'width:9px;height:15px;left:-4.5px;top:-50px';
        c.appendChild(fl);
        place(c, Math.cos(a) * rr, topY, Math.sin(a) * rr);
      });
    } else {
      const n = top3 === 'macarons' ? 7 : 8;
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n, rr = topR * .62;
        const col = top3 === 'cherry' ? '#e11d48' : top3 === 'gold' ? '#ffc861'
          : top3 === 'berry' ? '#5b3fd0' : pastel[i % pastel.length];
        const sz = top3 === 'macarons' ? 20 : 15;
        place(sphere(sz, col), Math.cos(a) * rr, topY - sz / 2, Math.sin(a) * rr);
      }
      place(sphere(top3 === 'gold' ? 24 : 18, top3 === 'cherry' ? '#e11d48' : top3 === 'gold' ? '#ffd98a' : '#ff6f9c'), 0, topY - 10, 0);
    }
  }

  // rotation + drag
  let rotY = Math.random() * 360, rotX = -22, dragging = false, lx = 0, ly = 0, auto = true;
  const apply = () => stage.style.transform = `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  apply();
  scene.onpointerdown = e => { dragging = true; auto = false; lx = e.clientX; ly = e.clientY; scene.setPointerCapture(e.pointerId); };
  scene.onpointermove = e => {
    if (!dragging) return;
    rotY += (e.clientX - lx) * .6;
    rotX = Math.max(-60, Math.min(-5, rotX - (e.clientY - ly) * .3));
    lx = e.clientX; ly = e.clientY; apply();
  };
  scene.onpointerup = scene.onpointercancel = () => { dragging = false; setTimeout(() => auto = true, 1200); };
  if (scene._raf) cancelAnimationFrame(scene._raf);
  const tick = () => {
    if (!scene.isConnected) return;
    if (auto) { rotY += .5; apply(); }
    scene._raf = requestAnimationFrame(tick);
  };
  tick();
}

/* ---------- Data ---------- */
const CAKES = [
  { name: 'Galaxy Mirror Glaze', tag: '🌌 Best Seller', desc: 'Midnight blueberry sponge under a glittering cosmic glaze with golden stars.',
    price: 1899, bg: 'linear-gradient(135deg,#2b1b6b,#6a2fb5)', sponge: '#3b2a8f', cream: '#c9b8ff', frost: '#5b2fc0', tiers: [[78, 54], [54, 46]], top: 'gold' },
  { name: 'Filter Kaapi Tiramisu Tower', tag: '☕ Chennai Special', desc: 'South-Indian filter coffee soaked layers, mascarpone cream and dark cocoa.',
    price: 1499, bg: 'linear-gradient(135deg,#6b3e26,#b8794a)', sponge: '#8a5a3b', cream: '#f3e2c8', frost: '#4a2618', tiers: [[76, 56], [52, 44]], top: 'cherry' },
  { name: 'Rose Gulkand Cloud', tag: '🌹 Floral', desc: 'Pillowy rose sponge, gulkand cream and pastel macarons. Pure romance.',
    price: 1699, bg: 'linear-gradient(135deg,#ff6fa5,#ffb0cf)', sponge: '#ffb6cf', cream: '#fff0f6', frost: '#ff86b3', tiers: [[74, 50], [50, 44]], top: 'macarons' },
  { name: 'Butterfly Pea Lemon Dream', tag: '🦋 Colour-changing', desc: 'Natural blue sponge with zesty lemon curd. Tastes like sunshine.',
    price: 1399, bg: 'linear-gradient(135deg,#3a7bd5,#7be0f5)', sponge: '#6a9bff', cream: '#fff7b0', frost: '#fff3a0', tiers: [[80, 62]], top: 'berry' },
  { name: 'Biscoff Lava Bomb', tag: '🍪 Gooey', desc: 'Caramel biscuit crumb, molten Biscoff centre and a crunchy cookie crown.',
    price: 1299, bg: 'linear-gradient(135deg,#c76a1a,#ffb347)', sponge: '#d58a3a', cream: '#ffe2b0', frost: '#a8561a', tiers: [[70, 80]], top: 'cherry' },
  { name: 'Mango Masala Mojito', tag: '🥭 Summer Fusion', desc: 'Alphonso mango layers, mint cream and a whisper of chaat masala.',
    price: 1599, bg: 'linear-gradient(135deg,#ff9f1c,#7be0a3)', sponge: '#ffb627', cream: '#b9f3cf', frost: '#7be0a3', tiers: [[80, 40], [60, 38], [40, 36]], top: 'candles' },
  { name: 'Charcoal Black Sesame', tag: '🖤 Bold', desc: 'Toasted black sesame sponge, white-chocolate drip and gold leaf.',
    price: 1799, bg: 'linear-gradient(135deg,#1b1b1f,#4a4a55)', sponge: '#2a2a30', cream: '#dcdcdc', frost: '#f5f5f5', tiers: [[76, 54], [52, 46]], top: 'gold' },
  { name: 'Jaggery Banana Walnut Ragi', tag: '🌾 Wholesome', desc: 'Earthy ragi, caramelised banana and jaggery. Guilt-free comfort.',
    price: 1199, bg: 'linear-gradient(135deg,#7a5230,#c9a36b)', sponge: '#a47148', cream: '#f4e3c1', frost: '#e8c98f', tiers: [[72, 70]], top: 'macarons' }
];

const FLAVORS = { Vanilla: ['#f6dfb0', '#fff6e0'], 'Red Velvet': ['#a3162f', '#fff1f2'], Chocolate: ['#4a2618', '#a06a45'],
  Pistachio: ['#a8d08d', '#f4ffe0'], Blueberry: ['#7b61c9', '#efe7ff'], Mango: ['#ffb627', '#fff0c2'] };
const FROSTS = { Pink: '#ff8fb8', Cream: '#fffaf0', Cocoa: '#5a2e1e', Mint: '#8be8cf', Lavender: '#c3a6ff', Gold: '#ffc861' };
const TOPS = { 'Cherries': 'cherry', 'Macarons': 'macarons', 'Gold Pearls': 'gold', 'Blueberries': 'berry', 'Candles': 'candles', 'None': 'none' };

/* ---------- Hero ---------- */
const heroSets = [
  { n: 'Strawberry', c: '#ff6fa5', sponge: '#ffb6cf', cream: '#fff0f6', frost: '#ff86b3', top: 'cherry' },
  { n: 'Choco', c: '#5a2e1e', sponge: '#4a2618', cream: '#a06a45', frost: '#6b3a24', top: 'cherry' },
  { n: 'Pistachio', c: '#8ccf7a', sponge: '#a8d08d', cream: '#f4ffe0', frost: '#8be8cf', top: 'macarons' },
  { n: 'Blueberry', c: '#7b61c9', sponge: '#7b61c9', cream: '#efe7ff', frost: '#c3a6ff', top: 'berry' },
  { n: 'Mango', c: '#ffb627', sponge: '#ffb627', cream: '#fff0c2', frost: '#ffd36b', top: 'gold' }
];
const heroScene = document.getElementById('heroScene');
const heroSw = document.getElementById('heroSwatches');
const showHero = i => {
  const s = heroSets[i];
  buildCake(heroScene, { ...s, tiers: [[104, 62], [74, 52], [46, 44]] }, window.innerWidth < 900 ? .75 : 1);
  [...heroSw.children].forEach((el, k) => el.classList.toggle('on', k === i));
};
heroSets.forEach((s, i) => {
  const d = document.createElement('div');
  d.className = 'sw'; d.title = s.n; d.style.background = s.c;
  d.onclick = () => showHero(i);
  heroSw.appendChild(d);
});
showHero(0);

// floating emoji with mouse parallax
const fl = document.getElementById('floaties');
['🍓', '🍒', '🧁', '🍩', '⭐', '🍪', '🫐', '🍬', '✨', '🍰'].forEach((e, i) => {
  const s = document.createElement('i');
  s.textContent = e;
  s.style.cssText = `left:${Math.random() * 95}%;top:${Math.random() * 90}%;animation-delay:${-Math.random() * 6}s;font-size:${1.4 + Math.random() * 1.8}rem;opacity:.75`;
  s.dataset.d = (Math.random() * 40 + 10).toFixed(0);
  fl.appendChild(s);
});
document.querySelector('.hero').addEventListener('pointermove', e => {
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  fl.querySelectorAll('i').forEach(el => {
    const d = +el.dataset.d;
    el.style.transform = `translate(${x * d}px,${y * d}px)`;
  });
});

/* ---------- Menu cards ---------- */
const grid = document.getElementById('grid');
CAKES.forEach((c, i) => {
  const card = document.createElement('div');
  card.className = 'card';
  card.style.background = c.bg;
  card.innerHTML = `<span class="tag">${c.tag}</span><div class="mini"></div><h3>${c.name}</h3><p>${c.desc}</p>
    <div class="card-foot"><strong>${rupee(c.price)}</strong><button class="add">Add to cart</button></div>`;
  grid.appendChild(card);
  buildCake(card.querySelector('.mini'), c, .78);
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
  card.querySelector('.add').onclick = () => addToCart(c.name, c.price);
});

/* ---------- Builder ---------- */
const B = { flavor: 'Red Velvet', frost: 'Pink', tiers: 2, top: 'Cherries' };
const builderScene = document.getElementById('builderScene');
const TIER_SHAPES = { 1: [[90, 70]], 2: [[92, 56], [62, 46]], 3: [[98, 46], [70, 40], [44, 36]] };
const bPrice = () => 899 + (B.tiers - 1) * 550 + (B.top === 'None' ? 0 : 99);

function renderBuilder() {
  const [sp, cr] = FLAVORS[B.flavor];
  buildCake(builderScene, { sponge: sp, cream: cr, frost: FROSTS[B.frost], tiers: TIER_SHAPES[B.tiers], top: TOPS[B.top] }, 1);
  document.getElementById('bPrice').textContent = rupee(bPrice());
  document.querySelectorAll('.opt').forEach(o => o.classList.toggle('on', B[o.dataset.k] == o.dataset.v));
}
function makeOpts(id, key, items, swatch) {
  const box = document.getElementById(id);
  items.forEach(v => {
    const b = document.createElement('button');
    b.className = 'opt'; b.dataset.k = key; b.dataset.v = v;
    b.innerHTML = (swatch ? `<i style="background:${swatch[v]}"></i>` : '') + (key === 'tiers' ? v + (v == 1 ? ' tier' : ' tiers') : v);
    b.onclick = () => { B[key] = key === 'tiers' ? +v : v; renderBuilder(); };
    box.appendChild(b);
  });
}
makeOpts('optFlavor', 'flavor', Object.keys(FLAVORS), Object.fromEntries(Object.entries(FLAVORS).map(([k, v]) => [k, v[0]])));
makeOpts('optFrost', 'frost', Object.keys(FROSTS), FROSTS);
makeOpts('optTiers', 'tiers', [1, 2, 3]);
makeOpts('optTop', 'top', Object.keys(TOPS));
renderBuilder();
document.getElementById('bAdd').onclick = () =>
  addToCart(`Custom: ${B.flavor} · ${B.frost} · ${B.tiers} tier · ${B.top}`, bPrice());

/* ---------- Cart ---------- */
let cart = [];
const drawer = document.getElementById('drawer');
const toast = document.getElementById('toast');

function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove('show'), 2200);
}
function confetti() {
  const cols = ['#ff4d8d', '#ffc861', '#7be0c3', '#b79cff', '#fff'];
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}vw;width:${6 + Math.random() * 8}px;height:${10 + Math.random() * 8}px;
      background:${cols[i % cols.length]};animation-duration:${1.5 + Math.random() * 2}s;animation-delay:${Math.random() * .5}s`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4000);
  }
}
function addToCart(name, price) {
  cart.push({ name, price });
  renderCart(); showToast('Added: ' + name.split(':')[0]); confetti();
}
function renderCart() {
  document.getElementById('cartCount').textContent = cart.length;
  const ul = document.getElementById('cartList');
  ul.innerHTML = cart.length ? '' : '<li class="empty">Your cart is empty 🍰</li>';
  cart.forEach((it, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${it.name}<br><b>${rupee(it.price)}</b></span><button>🗑</button>`;
    li.querySelector('button').onclick = () => { cart.splice(i, 1); renderCart(); };
    ul.appendChild(li);
  });
  document.getElementById('cartTotal').textContent = rupee(cart.reduce((a, c) => a + c.price, 0));
}
document.getElementById('cartBtn').onclick = () => drawer.classList.add('open');
document.getElementById('closeCart').onclick = () => drawer.classList.remove('open');
renderCart();

/* ---------- Checkout / Order form ---------- */
// Replace with your shop's WhatsApp number (country code + number, no + or spaces)
const SHOP_WHATSAPP = '910000000000';
// Optional: paste a form-endpoint URL (e.g. Formspree) so every order is also sent to you automatically
const ORDER_ENDPOINT = '';
const DELIVERY_FEE = 99;

const modal = document.getElementById('orderModal');
const form = document.getElementById('orderForm');
const okBox = document.getElementById('orderSuccess');
const cartSum = () => cart.reduce((a, c) => a + c.price, 0);
const isDelivery = () => form.mode.value === 'delivery';

function updateSummary() {
  const fee = isDelivery() ? DELIVERY_FEE : 0;
  document.getElementById('sumList').innerHTML = '';
  cart.forEach(c => {
    const li = document.createElement('li');
    const a = document.createElement('span'); a.textContent = c.name;
    const b = document.createElement('b'); b.textContent = rupee(c.price);
    li.append(a, b);
    document.getElementById('sumList').appendChild(li);
  });
  document.getElementById('sumSub').textContent = rupee(cartSum());
  document.getElementById('sumFee').textContent = fee ? rupee(fee) : 'Free';
  document.getElementById('sumTotal').textContent = rupee(cartSum() + fee);
}
function syncMode() {
  const d = isDelivery();
  ['address', 'city', 'pincode'].forEach(n => form[n].required = d);
  document.getElementById('addrFields').style.display = d ? '' : 'none';
  updateSummary();
}
function openCheckout() {
  if (!cart.length) return showToast('Add a cake first 🍰');
  drawer.classList.remove('open');
  form.hidden = false; okBox.hidden = true;
  const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  form.date.min = t.toISOString().slice(0, 10);
  syncMode();
  modal.classList.add('open');
}
function closeCheckout() { modal.classList.remove('open'); }

document.getElementById('checkout').onclick = openCheckout;
document.getElementById('closeModal').onclick = closeCheckout;
document.getElementById('okClose').onclick = closeCheckout;
modal.addEventListener('pointerdown', e => { if (e.target === modal) closeCheckout(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCheckout(); });
form.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', syncMode));
form.phone.addEventListener('input', () => form.phone.value = form.phone.value.replace(/\D/g, ''));
form.pincode.addEventListener('input', () => form.pincode.value = form.pincode.value.replace(/\D/g, ''));

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const fd = Object.fromEntries(new FormData(form).entries());
  const fee = isDelivery() ? DELIVERY_FEE : 0;
  const order = {
    id: 'BMD' + Date.now().toString(36).toUpperCase().slice(-6),
    placedAt: new Date().toISOString(),
    customer: { name: fd.name.trim(), phone: fd.phone, email: fd.email || '' },
    mode: fd.mode,
    address: isDelivery() ? `${fd.address.trim()}, ${fd.city.trim()} - ${fd.pincode}${fd.landmark ? ' (Near ' + fd.landmark.trim() + ')' : ''}` : 'Pickup from shop',
    date: fd.date, slot: fd.slot, message: fd.message || '', notes: fd.notes || '', payment: fd.payment,
    items: cart.map(c => ({ ...c })), subtotal: cartSum(), deliveryFee: fee, total: cartSum() + fee
  };

  const btn = document.getElementById('placeBtn');
  btn.disabled = true; btn.textContent = 'Placing order…';
  try {   // keep a copy on this device
    const all = JSON.parse(localStorage.getItem('bmd_orders') || '[]');
    all.push(order); localStorage.setItem('bmd_orders', JSON.stringify(all));
  } catch (_) {}
  if (ORDER_ENDPOINT) {
    try {
      await fetch(ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(order) });
    } catch (_) { showToast('Saved, but could not reach the shop server. Please use WhatsApp.'); }
  }
  btn.disabled = false; btn.textContent = 'Place Order 🎉';

  const lines = [
    `🧁 *New order ${order.id}* — Bake My Day`,
    ...order.items.map(i => `• ${i.name} — ${rupee(i.price)}`),
    `Total: ${rupee(order.total)} (${order.payment})`,
    `Name: ${order.customer.name}`, `Phone: ${order.customer.phone}`,
    `${isDelivery() ? 'Deliver to' : 'Mode'}: ${order.address}`,
    `When: ${order.date}, ${order.slot}`,
    order.message && `Cake message: ${order.message}`, order.notes && `Notes: ${order.notes}`
  ].filter(Boolean);
  document.getElementById('okWa').href = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  document.getElementById('okName').textContent = order.customer.name;
  document.getElementById('okId').textContent = order.id;
  document.getElementById('okWhen').textContent =
    `${isDelivery() ? 'Delivery' : 'Pickup'} on ${order.date} (${order.slot}). Total ${rupee(order.total)}, pay by ${order.payment.toLowerCase()}.`;
  form.hidden = true; okBox.hidden = false;
  cart = []; renderCart(); form.reset(); confetti(); setTimeout(confetti, 600);
});
