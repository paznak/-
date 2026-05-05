/* ===== BUSINESS INFO ===== */
const BUSINESS_PHONE    = '972545506249';
const BUSINESS_ADDRESS  = 'יוסף סמלו 72, נתיבות';
// Open Sun(0)–Thu(4), 10:00–18:00. Closed Fri(5) and Sat(6).
const OPEN_DAYS  = [0, 1, 2, 3, 4];
const OPEN_HOUR  = 10;
const CLOSE_HOUR = 18;

/* ===== APP DATA ===== */

const PRODUCTS = {
  falafel: {
    id: 'falafel',
    name: 'פלאפל',
    basePrice: 23,
    image: 'images/falafel.png',
    steps: ['inside', 'side-salads', 'paid-extras', 'notes', 'summary']
  },
  sabich: {
    id: 'sabich',
    name: 'סביח',
    basePrice: 23,
    image: 'images/sabich.png',
    steps: ['inside', 'side-salads', 'paid-extras', 'notes', 'summary']
  },
  'falafel-sabich': {
    id: 'falafel-sabich',
    name: 'פלאפל סביח',
    basePrice: 25,
    image: 'images/falafel-sabich.png',
    steps: ['inside', 'side-salads', 'paid-extras', 'notes', 'summary']
  }
};

const INSIDE_OPTIONS = [
  { id: 'hummus', name: 'חומוס', price: 0 },
  { id: 'hot-red', name: 'חריף אדום', price: 0 },
  { id: 'tahini', name: 'טחינה', price: 0 },
  { id: 'amba', name: 'עמבה', price: 0 },
  { id: 'garlic-green', name: 'שום פיקנטי ירוק', price: 0 },
  { id: 'cucumber', name: 'מלפפון', price: 0 },
  { id: 'tomato', name: 'עגבנייה', price: 0 },
  { id: 'pickled-cucumber', name: 'מלפפון חמוץ', price: 0 },
  { id: 'onion', name: 'בצל', price: 0 },
  { id: 'parsley', name: 'פטרוזיליה', price: 0 },
  { id: 'fried-eggplant', name: 'חציל מטוגן', price: 0 }
];

const SIDE_SALADS = [
  { id: 'jalapeno', name: 'חלפיניו מוחמץ' },
  { id: 'shishito', name: 'פלפל שיפקה' },
  { id: 'tahini-side', name: 'טחינה' },
  { id: 'amba-side', name: 'עמבה' },
  { id: 'hot', name: 'חריף' }
];

const PAID_EXTRAS = [
  { id: 'cigar', name: 'סיגר', price: 3 },
  { id: 'falafel-ball', name: 'כדור פלאפל', price: 2 },
  { id: 'extra-egg', name: 'ביצה נוספת', price: 3 }
];

const EXTRAS_ITEMS = [
  { id: 'cigar', name: 'סיגר', desc: 'במילוי תפוח אדמה', price: 3, image: 'images/cigar.png' },
  { id: 'falafel-ball', name: 'כדור פלאפל', desc: '', price: 2, image: 'images/falafel-ball.png' }
];

const DRINKS_ITEMS = [
  { id: 'water', name: 'מים', desc: '', price: 10, image: 'images/water.png' },
  { id: 'soda', name: 'סודה', desc: '', price: 10, image: 'images/soda.png' },
  { id: 'coke', name: 'קוקה קולה בבקבוק', desc: '', price: 10, image: 'images/coke.png' },
  { id: 'coke-zero', name: 'קוקה קולה זירו בבקבוק', desc: '', price: 10, image: 'images/coke-zero.png' },
  { id: 'peach', name: 'פיוזטי', desc: 'אפרסק', price: 10, image: 'images/peach.png' },
  { id: 'sprite', name: 'ספרייט', desc: '', price: 9, image: 'images/sprite.png' }
];

/* ===== APP STATE ===== */

let cart = [];
let deliveryType = 'pickup';
let lastOrderNumber = '';
let checkoutStep = 0;

// Wizard state
let wizard = {
  product: null,
  currentStep: 0,
  quantity: 1,
  selections: {
    inside: {},    // { id: true }
    sideSalads: {}, // { id: count }
    paidExtras: {}, // { id: true }
    name: '',
    notes: ''
  }
};

/* ===== INIT ===== */

document.addEventListener('DOMContentLoaded', () => {
  renderExtras();
  renderDrinks();
  updateCartBadge();
  checkBusinessHours();
});

/* ===== BUSINESS HOURS ===== */

function isBusinessOpen() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun … 6=Sat
  const mins = now.getHours() * 60 + now.getMinutes();
  if (!OPEN_DAYS.includes(day)) return false;
  return mins >= OPEN_HOUR * 60 && mins < CLOSE_HOUR * 60;
}

function checkBusinessHours() {
  const banner = document.getElementById('closed-banner');
  if (!isBusinessOpen()) {
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

/* ===== TAB SWITCHING (unused — kept for safety) ===== */
function switchTab() {}

/* ===== RENDER SIMPLE LISTS ===== */

function renderExtras() {
  const el = document.getElementById('extras-list');
  el.innerHTML = EXTRAS_ITEMS.map(item => renderSimpleItem(item, 'extra')).join('');
}

function renderDrinks() {
  const el = document.getElementById('drinks-list');
  el.innerHTML = DRINKS_ITEMS.map(item => renderSimpleItem(item, 'drink')).join('');
}

function renderSimpleItem(item, type) {
  const qty = getSimpleItemQty(item.id, type);
  return `
    <div class="simple-item">
      <div class="simple-item-left">
        <div style="width:68px;height:68px;border-radius:10px;background:#f5f5f5;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;">
          <img src="${item.image}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;" />
        </div>
        <div class="simple-item-info">
          <span class="simple-item-name">${item.name}</span>
          ${item.desc ? `<span class="simple-item-desc">${item.desc}</span>` : ''}
          <span class="simple-item-price">₪${item.price.toFixed(2)}</span>
        </div>
      </div>
      <div class="simple-item-right">
        <div class="qty-control">
          <button class="qty-btn" onclick="changeSimpleQty('${item.id}','${type}',-1)">−</button>
          <span class="qty-num" id="qty-${type}-${item.id}">${qty}</span>
          <button class="qty-btn" onclick="changeSimpleQty('${item.id}','${type}',1)">+</button>
        </div>
      </div>
    </div>
  `;
}

function getSimpleItemQty(id, type) {
  const found = cart.filter(i => i.type === type && i.id === id);
  return found.reduce((sum, i) => sum + i.qty, 0);
}

function changeSimpleQty(id, type, delta) {
  const items = type === 'extra' ? EXTRAS_ITEMS : DRINKS_ITEMS;
  const itemDef = items.find(i => i.id === id);
  if (!itemDef) return;

  // Find existing cart entry for this simple item
  let existing = cart.find(i => i.type === type && i.id === id);

  if (existing) {
    existing.qty += delta;
    if (existing.qty < 0) existing.qty = 0;
    if (existing.qty === 0) cart = cart.filter(i => !(i.type === type && i.id === id));
  } else if (delta > 0) {
    cart.push({
      cartId: Date.now() + Math.random(),
      type,
      id,
      name: itemDef.name,
      price: itemDef.price,
      qty: 1,
      details: ''
    });
  }

  // Refresh qty display
  const el = document.getElementById(`qty-${type}-${id}`);
  if (el) el.textContent = getSimpleItemQty(id, type);

  updateCartBadge();
}

/* ===== CART BADGE & WIDGET ===== */

function updateCartBadge() {
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById('cart-badge');
  badge.textContent = totalQty;
  badge.style.display = totalQty > 0 ? 'flex' : 'none';

  // Floating Cart Widget
  const floatingBtn = document.getElementById('floating-cart');
  if (totalQty > 0) {
    floatingBtn.classList.add('visible');
    updateCartTotal(); // ensure total is updated
  } else {
    floatingBtn.classList.remove('visible');
  }
}

/* ===== WIZARD ===== */

function openProductWizard(productId) {
  const product = PRODUCTS[productId];
  if (!product) return;

  // Reset wizard
  wizard = {
    product,
    currentStep: 0,
    quantity: 1,
    selections: {
      inside: {},
      sideSalads: {},
      paidExtras: {},
      name: '',
      notes: ''
    }
  };

  // Set hero image
  document.getElementById('wizard-hero-img').src = product.image;
  document.getElementById('wizard-hero-img').alt = product.name;
  document.getElementById('wizard-product-name').textContent = product.name;
  document.getElementById('wizard-product-label').textContent = product.name;

  renderWizardStep();
  document.getElementById('wizard-modal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeWizard() {
  document.getElementById('wizard-modal').style.display = 'none';
  document.body.style.overflow = '';
}

function renderWizardStep() {
  const { product, currentStep, selections, quantity } = wizard;
  const steps = product.steps;
  const step = steps[currentStep];
  const totalSteps = steps.length;

  // Stepper: rendered N→0 with direction:ltr CSS → step-0 appears on the RIGHT (correct RTL)
  const stepper = document.getElementById('stepper');
  let stepperHtml = '';
  for (let i = steps.length - 1; i >= 0; i--) {
    let cls = 'step-dot';
    if (i === currentStep) cls += ' active';
    else if (i < currentStep) cls += ' done';
    const line = i > 0 ? '<div class="step-line"></div>' : '';
    stepperHtml += `<div class="${cls}"></div>${line}`;
  }
  stepper.innerHTML = stepperHtml;

  // Content
  const contentEl = document.getElementById('step-content');
  const actionsEl = document.getElementById('wizard-actions');
  const priceEl = document.getElementById('wizard-price');

  priceEl.textContent = `₪${calcWizardPrice().toFixed(2)}`;

  // Render step
  switch (step) {
    case 'summary':
      contentEl.innerHTML = renderSummaryStep();
      actionsEl.innerHTML = `
        <div class="summary-actions" style="width:100%;">
          <div class="quantity-bar">
            <button class="qty-bar-btn" onclick="changeWizardQty(-1)">−</button>
            <span class="qty-bar-num" id="wiz-qty">${quantity}</span>
            <button class="qty-bar-btn" onclick="changeWizardQty(1)">+</button>
          </div>
          <button class="btn-add-cart" onclick="addWizardToCart()">הוסף לסל</button>
        </div>
      `;
      break;

    case 'inside':
      contentEl.innerHTML = renderInsideStep();
      actionsEl.innerHTML = `
        <button class="btn-outline" onclick="wizardBack()">חזור</button>
        <button class="btn-primary" onclick="wizardNext()">הבא</button>
      `;
      break;

    case 'side-salads':
      contentEl.innerHTML = renderSideSaladsStep();
      actionsEl.innerHTML = `
        <button class="btn-outline" onclick="wizardBack()">חזור</button>
        <button class="btn-primary" onclick="wizardNext()">הבא</button>
      `;
      break;

    case 'paid-extras':
      contentEl.innerHTML = renderPaidExtrasStep();
      actionsEl.innerHTML = `
        <button class="btn-outline" onclick="wizardBack()">חזור</button>
        <button class="btn-primary" onclick="wizardNext()">הבא</button>
      `;
      break;

    case 'notes':
      contentEl.innerHTML = renderNotesStep();
      actionsEl.innerHTML = `
        <button class="btn-outline" onclick="wizardBack()">חזור</button>
        <button class="btn-primary" onclick="wizardNext()">הבא</button>
      `;
      break;
  }
}

function renderSummaryStep() {
  const { selections, product } = wizard;

  const insideList = Object.keys(selections.inside).filter(k => selections.inside[k]);
  const sideList = Object.keys(selections.sideSalads).filter(k => selections.sideSalads[k] > 0);
  const extrasList = Object.keys(selections.paidExtras).filter(k => selections.paidExtras[k]);

  const getInsideText = () => insideList.length
    ? insideList.map(id => INSIDE_OPTIONS.find(o => o.id === id)?.name).filter(Boolean).join(', ')
    : '-';

  const getSidesText = () => sideList.length
    ? sideList.map(id => {
      const name = SIDE_SALADS.find(o => o.id === id)?.name;
      const count = selections.sideSalads[id];
      return count > 1 ? `${name} (×${count})` : name;
    }).join(', ')
    : '-';

  const getExtrasText = () => extrasList.length
    ? extrasList.map(id => PAID_EXTRAS.find(o => o.id === id)?.name).filter(Boolean).join(', ')
    : '-';

  return `
    <div class="summary-rows">
      <div class="summary-row" onclick="goToStep('inside')">
        <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px; text-align:right;">
          <span class="summary-label">מה תרצה/י בתוך המנה?</span>
          <span class="summary-value">${getInsideText()}</span>
        </div>
        <button class="summary-edit">שנה</button>
      </div>
      <div class="summary-row" onclick="goToStep('side-salads')">
        <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px; text-align:right;">
          <span class="summary-label">סלטים בצד</span>
          <span class="summary-value">${getSidesText()}</span>
        </div>
        <button class="summary-edit">שנה</button>
      </div>
      <div class="summary-row" onclick="goToStep('paid-extras')">
        <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px; text-align:right;">
          <span class="summary-label">תוספות בצד בתשלום</span>
          <span class="summary-value">${getExtrasText()}</span>
        </div>
        <button class="summary-edit">שנה</button>
      </div>
      <div class="summary-row" onclick="goToStep('notes')">
        <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px; text-align:right;">
          <span class="summary-label">הערות</span>
          <span class="summary-value">${selections.notes || '-'}</span>
        </div>
        <button class="summary-edit">שנה</button>
      </div>
    </div>
  `;
}

function renderInsideStep() {
  const { selections } = wizard;
  return `
    <p class="step-title">מה תרצה/י בתוך המנה?</p>
    <div class="radio-options">
      ${INSIDE_OPTIONS.map(opt => {
        const selected = selections.inside[opt.id] ? 'selected' : '';
        return `
          <div class="radio-option ${selected}" onclick="toggleInside('${opt.id}')">
            <div class="radio-circle"></div>
            <div class="radio-option-right">
              <span class="radio-option-name">${opt.name}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderSideSaladsStep() {
  const { selections } = wizard;
  return `
    <p class="step-title">סלטים בצד</p>
    <div class="counter-options">
      ${SIDE_SALADS.map(opt => {
        const count = selections.sideSalads[opt.id] || 0;
        const selected = count > 0 ? 'selected' : '';
        return `
          <div class="counter-option ${selected}" id="side-opt-${opt.id}">
            <span class="counter-option-name">${opt.name}</span>
            <div class="counter-option-controls">
              <div class="count-control">
                <button class="count-btn" onclick="changeSide('${opt.id}',-1)">−</button>
                <span class="count-num" id="side-count-${opt.id}">${count}</span>
                <button class="count-btn" onclick="changeSide('${opt.id}',1)">+</button>
              </div>
              <div class="radio-circle"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderPaidExtrasStep() {
  const { selections } = wizard;
  return `
    <p class="step-title">תוספות בצד בתשלום</p>
    <div class="radio-options">
      ${PAID_EXTRAS.map(opt => {
        const count = selections.paidExtras[opt.id] || 0;
        const selected = count > 0 ? 'selected' : '';
        return `
          <div class="counter-option ${selected}" id="extra-opt-${opt.id}">
            <div style="display:flex; flex-direction:column; gap:2px;">
              <span class="counter-option-name">${opt.name}</span>
              <span class="radio-option-price" style="font-size:13px; color:var(--text-light);">+ ₪${opt.price.toFixed(2)}</span>
            </div>
            <div class="counter-option-controls">
              <div class="count-control">
                <button class="count-btn" onclick="changePaidExtra('${opt.id}',-1)">−</button>
                <span class="count-num" id="extra-count-${opt.id}">${count}</span>
                <button class="count-btn" onclick="changePaidExtra('${opt.id}',1)">+</button>
              </div>
              <div class="radio-circle"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderNotesStep() {
  const { selections } = wizard;
  return `
    <p class="step-title">הערות</p>
    <div class="notes-form">
      <input 
        type="text" 
        placeholder="שם הסועד" 
        value="${selections.name}"
        oninput="wizard.selections.name = this.value"
        id="notes-name-input"
      />
      <textarea 
        placeholder="הערות למנה..."
        oninput="wizard.selections.notes = this.value"
        id="notes-text-input"
      >${selections.notes}</textarea>
    </div>
  `;
}

/* ===== WIZARD INTERACTIONS ===== */

function toggleInside(id) {
  wizard.selections.inside[id] = !wizard.selections.inside[id];
  renderWizardStep();
}

function changeSide(id, delta) {
  const current = wizard.selections.sideSalads[id] || 0;
  const newVal = Math.min(3, Math.max(0, current + delta)); // max 3 per salad
  wizard.selections.sideSalads[id] = newVal;

  // Update DOM directly for smooth UX
  const countEl = document.getElementById(`side-count-${id}`);
  const optEl = document.getElementById(`side-opt-${id}`);
  if (countEl) countEl.textContent = newVal;
  if (optEl) {
    if (newVal > 0) optEl.classList.add('selected');
    else optEl.classList.remove('selected');
  }

  document.getElementById('wizard-price').textContent = `₪${calcWizardPrice().toFixed(2)}`;
}

function togglePaidExtra(id) {
  // now unused — paid extras use changePaidExtra()
}

function changePaidExtra(id, delta) {
  const current = wizard.selections.paidExtras[id] || 0;
  const newVal = Math.max(0, current + delta);
  wizard.selections.paidExtras[id] = newVal;

  const countEl = document.getElementById(`extra-count-${id}`);
  const optEl = document.getElementById(`extra-opt-${id}`);
  if (countEl) countEl.textContent = newVal;
  if (optEl) {
    if (newVal > 0) optEl.classList.add('selected');
    else optEl.classList.remove('selected');
  }

  document.getElementById('wizard-price').textContent = `₪${calcWizardPrice().toFixed(2)}`;
}

function changeWizardQty(delta) {
  wizard.quantity = Math.max(1, wizard.quantity + delta);
  const el = document.getElementById('wiz-qty');
  if (el) el.textContent = wizard.quantity;
  document.getElementById('wizard-price').textContent = `₪${calcWizardPrice().toFixed(2)}`;
}

function calcWizardPrice() {
  const { product, selections, quantity } = wizard;
  let price = product.basePrice;

  // Add paid extras (now with counts)
  Object.keys(selections.paidExtras).forEach(id => {
    const count = selections.paidExtras[id] || 0;
    if (count > 0) {
      const extra = PAID_EXTRAS.find(e => e.id === id);
      if (extra) price += extra.price * count;
    }
  });

  return price * quantity;
}

function wizardNext() {
  // Save notes if on notes step
  if (wizard.product.steps[wizard.currentStep] === 'notes') {
    const nameInput = document.getElementById('notes-name-input');
    const notesInput = document.getElementById('notes-text-input');
    if (nameInput) wizard.selections.name = nameInput.value;
    if (notesInput) wizard.selections.notes = notesInput.value;
  }

  const steps = wizard.product.steps;
  if (wizard.currentStep < steps.length - 1) {
    wizard.currentStep++;
    renderWizardStep();
  }
}

function wizardBack() {
  if (wizard.currentStep > 0) {
    wizard.currentStep--;
    renderWizardStep();
  } else {
    closeWizard();
  }
}

function goToStep(stepName) {
  const idx = wizard.product.steps.indexOf(stepName);
  if (idx !== -1) {
    wizard.currentStep = idx;
    renderWizardStep();
  }
}

/* ===== ADD TO CART ===== */

function addWizardToCart() {
  const { product, selections, quantity } = wizard;

  const insideList = Object.keys(selections.inside).filter(k => selections.inside[k])
    .map(id => INSIDE_OPTIONS.find(o => o.id === id)?.name).filter(Boolean);

  const sidesList = Object.keys(selections.sideSalads).filter(k => selections.sideSalads[k] > 0)
    .map(id => {
      const name = SIDE_SALADS.find(o => o.id === id)?.name;
      const count = selections.sideSalads[id];
      return count > 1 ? `${name} ×${count}` : name;
    });

  const extrasList = Object.keys(selections.paidExtras)
    .filter(k => (selections.paidExtras[k] || 0) > 0)
    .map(id => {
      const name = PAID_EXTRAS.find(o => o.id === id)?.name;
      const count = selections.paidExtras[id];
      return count > 1 ? `${name} ×${count}` : name;
    }).filter(Boolean);

  const details = [
    insideList.length ? `בתוך: ${insideList.join(', ')}` : '',
    sidesList.length ? `בצד: ${sidesList.join(', ')}` : '',
    extrasList.length ? `תוספות: ${extrasList.join(', ')}` : '',
    selections.notes ? `הערה: ${selections.notes}` : ''
  ].filter(Boolean).join(' | ');

  cart.push({
    cartId: Date.now() + Math.random(),
    type: 'main',
    id: product.id,
    name: product.name + (selections.name ? ` (${selections.name})` : ''),
    price: calcWizardPrice() / quantity, // unit price
    qty: quantity,
    details
  });

  closeWizard();
  updateCartBadge();

  // Flash feedback
  showAddFeedback(product.name);
}

function showAddFeedback(name) {
  const fb = document.createElement('div');
  fb.style.cssText = `
    position:fixed;bottom:30px;left:50%;transform:translateX(-50%);
    background:#333;color:white;padding:10px 20px;border-radius:20px;
    font-family:'Heebo',sans-serif;font-size:14px;font-weight:600;
    z-index:9999;animation:popIn 0.2s ease;white-space:nowrap;
  `;
  fb.textContent = `✓ ${name} נוסף לסל`;
  document.body.appendChild(fb);
  setTimeout(() => fb.remove(), 2000);
}

/* ===== CART MODAL ===== */

function openCart() {
  document.getElementById('cart-modal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
  goToCartView(0);
  renderCart();
}

function closeCart() {
  document.getElementById('cart-modal').style.display = 'none';
  document.body.style.overflow = '';
}

function renderCart() {
  const bodyEl = document.getElementById('cart-body');

  if (cart.length === 0) {
    bodyEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛍️</div>
        <p>הסל שלך ריק</p>
        <p style="font-size:13px;margin-top:4px;">הוסף מנות כדי להתחיל</p>
      </div>
    `;
    document.getElementById('btn-go-checkout').disabled = true;
  } else {
    bodyEl.innerHTML = cart.map(item => `
      <div class="cart-item" id="cart-item-${item.cartId}">
        <div class="cart-item-row">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-price">₪${(item.price * item.qty).toFixed(2)}</span>
        </div>
        ${item.details ? `<div class="cart-item-details">${item.details}</div>` : ''}
        <div class="cart-item-actions">
          <div class="cart-qty-control">
            <button class="cart-qty-btn" onclick="changeCartQty('${item.cartId}',-1)">−</button>
            <span class="cart-qty-num" id="cart-qty-${item.cartId}">${item.qty}</span>
            <button class="cart-qty-btn" onclick="changeCartQty('${item.cartId}',1)">+</button>
          </div>
          <button class="cart-remove-btn" onclick="removeCartItem('${item.cartId}')">הסר</button>
        </div>
      </div>
    `).join('');
    document.getElementById('btn-go-checkout').disabled = false;
  }

  updateCartTotal();
}

/* ===== MULTI-STEP CHECKOUT ===== */

const CHECKOUT_TITLES = ['\u05d4\u05e1\u05dc \u05e9\u05dc\u05d9', '\u05d0\u05d5\u05e4\u05df \u05e7\u05d1\u05dc\u05d4', '\u05d4\u05e4\u05e8\u05d8\u05d9\u05dd \u05e9\u05dc\u05da', '\u05d0\u05de\u05e6\u05e2\u05d9 \u05ea\u05e9\u05dc\u05d5\u05dd', '\u05e1\u05d9\u05db\u05d5\u05dd \u05d4\u05d6\u05de\u05e0\u05d4'];

function goToCartView(step) {
  checkoutStep = step;

  // Hide all views
  for (let i = 0; i <= 4; i++) {
    const v = document.getElementById(`cart-view-${i}`);
    if (v) v.style.display = 'none';
  }

  // Show target view
  const target = document.getElementById(`cart-view-${step}`);
  if (target) target.style.display = 'flex';

  // Title
  document.getElementById('cart-title').textContent = CHECKOUT_TITLES[step] || '\u05d4\u05d6\u05de\u05e0\u05d4';

  // Back / Close buttons
  document.getElementById('cart-back-btn').style.display = step > 0 ? 'flex' : 'none';
  document.getElementById('cart-close-btn').style.display = step === 0 ? 'flex' : 'none';

  // Progress bar
  const progress = document.getElementById('checkout-progress');
  progress.style.display = step > 0 ? 'flex' : 'none';

  if (step > 0) {
    for (let i = 1; i <= 4; i++) {
      const prog = document.getElementById(`prog-${i}`);
      if (!prog) continue;
      prog.classList.remove('active', 'done');
      if (i === step) prog.classList.add('active');
      else if (i < step) prog.classList.add('done');
    }
    for (let i = 1; i <= 3; i++) {
      const line = document.getElementById(`pline-${i}`);
      if (line) {
        if (i < step) line.classList.add('done');
        else line.classList.remove('done');
      }
    }
  }

  // Render summary on step 4
  if (step === 4) renderSummaryView();
}

function startCheckout() {
  if (cart.length === 0) return;
  if (!isBusinessOpen()) {
    alert('שלומי בפיתה סגור כרגע.שעות פעילות: אנו-חמישי 10:00–18:00.');
    return;
  }
  goToCartView(1);
}

function checkoutNext() {
  // Validate before advancing
  if (checkoutStep === 1 && deliveryType === 'delivery') {
    const addr = document.getElementById('cust-address').value.trim();
    if (!addr) { alert('\u05d0\u05e0\u05d0 \u05d4\u05d6\u05df \u05db\u05ea\u05d5\u05d1\u05ea \u05dc\u05de\u05e9\u05dc\u05d5\u05d7.'); return; }
  }
  if (checkoutStep === 2) {
    const name = document.getElementById('cust-name').value.trim();
    if (!name) { alert('אנא הזן שם מלא.'); return; }
    const phone = document.getElementById('cust-phone').value.trim();
    if (!phone) { alert('אנא הזן מספר טלפון.'); return; }
    const email = document.getElementById('cust-email').value.trim();
    if (!email || !email.includes('@') || !email.includes('.')) { alert('אנא הזן כתובת אימייל תקינה.'); return; }
  }
  if (checkoutStep < 4) goToCartView(checkoutStep + 1);
}

function checkoutBack() {
  if (checkoutStep > 0) goToCartView(checkoutStep - 1);
  else closeCart();
}

function renderSummaryView() {
  const body = document.getElementById('summary-view-body');
  if (!body) return;

  const subtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery  = deliveryType === 'delivery' ? 15 : 0;
  const total     = subtotal + delivery;
  const deliveryText = deliveryType === 'delivery' ? '\u05de\u05e9\u05dc\u05d5\u05d7 (+\u20aa15)' : '\u05d0\u05d9\u05e1\u05d5\u05e3 \u05e2\u05e6\u05de\u05d9';
  const customerName  = document.getElementById('cust-name').value.trim();
  const customerPhone = document.getElementById('cust-phone').value.trim();
  const addrVal = deliveryType === 'delivery' ? document.getElementById('cust-address').value : '';

  const itemsHtml = cart.map(item => `
    <div class="sum-item-row">
      <div class="sum-item-left">
        <span class="sum-item-name">${item.name}${item.qty > 1 ? ' &times;' + item.qty : ''}</span>
        ${item.details ? `<span class="sum-item-detail">${item.details}</span>` : ''}
      </div>
      <span class="sum-item-price">&#8362;${(item.price * item.qty).toFixed(2)}</span>
    </div>
  `).join('');

  const deliveryRow = delivery > 0 ? `
    <div class="sum-item-row" style="color:var(--text-mid);">
      <span class="sum-item-name">\u05de\u05e9\u05dc\u05d5\u05d7</span>
      <span class="sum-item-price">&#8362;15.00</span>
    </div>` : '';

  body.innerHTML = `
    <div class="checkout-section">
      <h3>\u05e4\u05e8\u05d8\u05d9 \u05d4\u05d4\u05d6\u05de\u05e0\u05d4</h3>
      <div class="sum-detail-card">
        <div class="sum-detail-row"><span>\u05e9\u05dd</span><span>${customerName}</span></div>
        <div class="sum-detail-row"><span>\u05d8\u05dc\u05e4\u05d5\u05df</span><span>${customerPhone}</span></div>
        <div class="sum-detail-row"><span>\u05e7\u05d1\u05dc\u05d4</span><span>${deliveryText}</span></div>
        ${addrVal ? `<div class="sum-detail-row"><span>\u05db\u05ea\u05d5\u05d1\u05ea</span><span>${addrVal}</span></div>` : ''}
        <div class="sum-detail-row"><span>\u05ea\u05e9\u05dc\u05d5\u05dd</span><span>\u05de\u05d6\u05d5\u05de\u05df</span></div>
      </div>
    </div>
    <div class="checkout-section">
      <h3>\u05d4\u05e4\u05e8\u05d9\u05d8\u05d9\u05dd</h3>
      <div class="sum-items-list">
        ${itemsHtml}${deliveryRow}
      </div>
    </div>
  `;

  // Update total in footer
  const totEl = document.getElementById('cart-total');
  if (totEl) totEl.textContent = `\u20aa${total.toFixed(2)}`;
}

function changeCartQty(cartId, delta) {
  const item = cart.find(i => String(i.cartId) === String(cartId));
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => String(i.cartId) !== String(cartId));
    renderCart();
    updateCartBadge();
    return;
  }

  const qtyEl = document.getElementById(`cart-qty-${cartId}`);
  const priceEl = document.querySelector(`#cart-item-${cartId} .cart-item-price`);
  if (qtyEl) qtyEl.textContent = item.qty;
  if (priceEl) priceEl.textContent = `₪${(item.price * item.qty).toFixed(2)}`;

  updateCartTotal();
  updateCartBadge();
}

function removeCartItem(cartId) {
  cart = cart.filter(i => String(i.cartId) !== String(cartId));
  renderCart();
  updateCartBadge();
}

function updateDelivery() {
  const radio = document.querySelector('input[name="delivery"]:checked');
  deliveryType = radio ? radio.value : 'pickup';
  updateCartTotal();
  
  // Toggle delivery specific fields
  const deliveryFields = document.getElementById('delivery-fields');
  if (deliveryType === 'delivery') {
    deliveryFields.style.display = 'flex';
  } else {
    deliveryFields.style.display = 'none';
  }
}

function updateCartTotal() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = deliveryType === 'delivery' ? 15 : 0;
  const total = subtotal + delivery;
  
  const subEl = document.getElementById('cart-subtotal');
  if (subEl) subEl.textContent = `₪${subtotal.toFixed(2)}`;
  
  const totEl = document.getElementById('cart-total');
  if (totEl) totEl.textContent = `₪${total.toFixed(2)}`;
  
  // Update floating widget total
  const floatTotal = document.getElementById('floating-cart-total');
  if (floatTotal) floatTotal.textContent = `₪${subtotal.toFixed(2)}`; // Only show subtotal on widget
}

/* ===== WHATSAPP ORDER (CallMeBot - silent background to owner) ===== */
// Paste your CallMeBot API key here once received:
const CALLMEBOT_API_KEY = 'YOUR_CALLMEBOT_KEY';

function sendWhatsAppOrder(orderNumber, customerName, customerPhone) {
  if (!CALLMEBOT_API_KEY || CALLMEBOT_API_KEY === 'YOUR_CALLMEBOT_KEY') {
    console.warn('WhatsApp: CallMeBot key not set yet.');
    return;
  }

  const itemLines = cart.map(item => {
    const qty = item.qty > 1 ? ` x${item.qty}` : '';
    return `${item.name}${qty} - ${(item.price * item.qty).toFixed(2)} nis`;
  }).join(' | ');

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = deliveryType === 'delivery' ? 15 : 0;
  const total    = subtotal + delivery;
  const typeText = deliveryType === 'delivery' ? 'Delivery' : 'Pickup';
  const addrLine = deliveryType === 'delivery'
    ? ` | Addr: ${document.getElementById('cust-address').value}` : '';

  const msg = `NEW ORDER ${orderNumber} | ${customerName} | ${customerPhone} | ${typeText}${addrLine} | ${itemLines} | Total: ${total.toFixed(2)} nis`;

  const url = `https://api.callmebot.com/whatsapp.php?phone=${BUSINESS_PHONE}&text=${encodeURIComponent(msg)}&apikey=${CALLMEBOT_API_KEY}`;

  fetch(url, { mode: 'no-cors' })
    .then(() => console.log('WhatsApp notification sent to owner'))
    .catch(err => console.error('WhatsApp error:', err));
}

/* ===== EMAIL ORDER ===== */

function sendOrderEmail(orderNumber, customerName, customerPhone) {
  const itemLines = cart.map(item => {
    const qty  = item.qty > 1 ? ` ×${item.qty}` : '';
    const price = `₪${(item.price * item.qty).toFixed(2)}`;
    const detail = item.details ? `\n   └ ${item.details}` : '';
    return `• ${item.name}${qty} — ${price}${detail}`;
  }).join('\n');

  const subtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery  = deliveryType === 'delivery' ? 15 : 0;
  const total     = subtotal + delivery;
  const typeText  = deliveryType === 'delivery' ? 'משלוח (+₪15)' : 'איסוף עצמי';

  const addrLine = deliveryType === 'delivery'
    ? `\nכתובת: ${document.getElementById('cust-address').value}` : '';

  const body = [
    `🧆 הזמנה חדשה משלומי בפיתה`,
    `─────────────────────────`,
    `מספר הזמנה: ${orderNumber}`,
    `שם: ${customerName}`,
    `טלפון: ${customerPhone}`,
    `אופן קבלה: ${typeText}${addrLine}`,
    `אמצעי תשלום: מזומן`,
    `─────────────────────────`,
    `פריטים:\n${itemLines}`,
    `─────────────────────────`,
    `סה"כ לתשלום: ₪${total.toFixed(2)}`,
  ].join('\n');

  const templateParams = {
    to_email:     'shalomi.bapita@gmail.com',
    order_number: orderNumber,
    customer_name: customerName,
    customer_phone: customerPhone,
    delivery_type: typeText,
    items_list:   itemLines,
    total_price:  `₪${total.toFixed(2)}`,
    full_message: body,
  };

  emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
    .then(() => console.log('✅ Owner email sent:', orderNumber))
    .catch(err => console.error('❌ Email error:', err));
}

/* ===== CUSTOMER CONFIRMATION EMAIL ===== */

function sendCustomerConfirmationEmail(orderNumber, customerName, customerEmail) {
  const itemLines = cart.map(item => {
    const qty   = item.qty > 1 ? ` ×${item.qty}` : '';
    const price = `₪${(item.price * item.qty).toFixed(2)}`;
    return `• ${item.name}${qty} — ${price}`;
  }).join('\n');

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = deliveryType === 'delivery' ? 15 : 0;
  const total    = subtotal + delivery;
  const typeText = deliveryType === 'delivery' ? 'משלוח' : 'איסוף עצמי';

  const templateParams = {
    to_email:      customerEmail,
    customer_name: customerName,
    order_number:  orderNumber,
    items_list:    itemLines,
    total_price:   `₪${total.toFixed(2)}`,
    delivery_type: typeText,
    business_address: BUSINESS_ADDRESS,
    eta: '20–30 דקות'
  };

  emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_CUSTOMER_TEMPLATE_ID, templateParams)
    .then(() => console.log('✅ Customer confirmation sent to:', customerEmail))
    .catch(err => console.error('❌ Customer email error:', err));
}

function finalizeCheckout() {
  if (cart.length === 0) return;

  // Capture values BEFORE clearing
  const customerName  = document.getElementById('cust-name').value.trim();
  const customerPhone = document.getElementById('cust-phone').value.trim();
  const customerEmail = document.getElementById('cust-email').value.trim();

  // Generate order number
  lastOrderNumber = '#SB' + (Math.floor(1000 + Math.random() * 9000));
  document.getElementById('success-order-number').textContent = lastOrderNumber;

  // 1. Email to business owner
  sendOrderEmail(lastOrderNumber, customerName, customerPhone);
  // 2. WhatsApp to business owner
  sendWhatsAppOrder(lastOrderNumber, customerName, customerPhone);
  // 3. Confirmation email to customer
  if (customerEmail) sendCustomerConfirmationEmail(lastOrderNumber, customerName, customerEmail);

  closeCart();
  cart = [];
  updateCartBadge();

  // Reset fields
  ['cust-name','cust-phone','cust-email','cust-address','cust-apt','cust-floor','cust-instructions'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  // Reset delivery radio
  const pickupRadio = document.querySelector('input[name="delivery"][value="pickup"]');
  if (pickupRadio) pickupRadio.checked = true;
  deliveryType = 'pickup';
  const deliveryFields = document.getElementById('delivery-fields');
  if (deliveryFields) deliveryFields.style.display = 'none';

  renderExtras();
  renderDrinks();
  document.getElementById('success-modal').style.display = 'flex';
}

function closeSuccess() {
  document.getElementById('success-modal').style.display = 'none';
  document.body.style.overflow = '';
}

// Close wizard on overlay click
document.getElementById('wizard-modal').addEventListener('click', function(e) {
  if (e.target === this) closeWizard();
});
