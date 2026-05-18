/* ==========================================================================
   CAFÉ VAN GOGH - INTERACTIVE ENGINE (JAVASCRIPT)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Inicialización de componentes
  initTabs();
  initReviewsSlider();
  initMenuFilters();
  initCartSimulation();
});

/* ==========================================================================
   1. SISTEMA DE TABS DE NAVEGACIÓN
   ========================================================================== */
function initTabs() {
  const tabsDock = document.querySelector('.tabs-dock');
  window.switchTab = function(tabName) {
    if (!tabsDock) return;
    
    // Actualiza atributo para mover el indicador deslizable (CSS)
    tabsDock.setAttribute('data-active-tab', tabName);
    
    // Actualiza botones activos
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
      if (btn.id === `tab-${tabName}`) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    
    // Intercambia paneles de contenido
    const panes = document.querySelectorAll('.tab-pane');
    panes.forEach(pane => {
      if (pane.id === `pane-${tabName}`) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Desplazamiento suave hasta el dock de navegación si el usuario está muy abajo
    const dockRect = tabsDock.getBoundingClientRect();
    if (dockRect.top < 0 || dockRect.bottom > window.innerHeight) {
      tabsDock.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
}

/* ==========================================================================
   2. REVIEWS CAROUSEL SLIDER (DESLIZADOR DE RESEÑAS)
   ========================================================================== */
function initReviewsSlider() {
  const track = document.getElementById('reviews-track');
  const prevBtn = document.getElementById('prev-review-btn');
  const nextBtn = document.getElementById('next-review-btn');
  if (!track || !prevBtn || !nextBtn) return;

  let currentIndex = 0;
  
  function getSlidesPerView() {
    return window.innerWidth > 768 ? 2 : 1;
  }

  function updateSliderPosition() {
    const slides = document.querySelectorAll('.review-slide-3d');
    const slideCount = slides.length;
    const slidesPerView = getSlidesPerView();
    const maxIndex = Math.max(0, slideCount - slidesPerView);
    
    // Limitar índice
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    if (currentIndex < 0) currentIndex = 0;
    
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = 30; // Correspondiente al gap CSS de 30px
    
    const offset = currentIndex * (slideWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;
    
    // Deshabilitar botones en los extremos
    if (currentIndex === 0) {
      prevBtn.style.opacity = '0.5';
      prevBtn.style.pointerEvents = 'none';
    } else {
      prevBtn.style.opacity = '1';
      prevBtn.style.pointerEvents = 'auto';
    }

    if (currentIndex >= maxIndex) {
      nextBtn.style.opacity = '0.5';
      nextBtn.style.pointerEvents = 'none';
    } else {
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
    }
  }

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateSliderPosition();
    }
  });

  nextBtn.addEventListener('click', () => {
    const slides = document.querySelectorAll('.review-slide-3d');
    const slidesPerView = getSlidesPerView();
    if (currentIndex < slides.length - slidesPerView) {
      currentIndex++;
      updateSliderPosition();
    }
  });

  // Escuchar redimensionamiento para recalcular anchos
  window.addEventListener('resize', updateSliderPosition);
  
  // Inicialización de la primera posición
  updateSliderPosition();
}

/* ==========================================================================
   3. FILTRADO DINÁMICO DEL MENÚ
   ========================================================================== */
function initMenuFilters() {
  window.filterMenu = function(category) {
    // 1. Actualizar el indicador deslizable en la consola de sub-pestañas
    const menuTabsDock = document.getElementById('menu-tabs-dock');
    if (menuTabsDock) {
      menuTabsDock.setAttribute('data-active-menu-tab', category);
    }

    // 2. Actualizar las clases active en los botones del mini dock
    const filterButtons = document.querySelectorAll('.menu-tab-btn');
    filterButtons.forEach(btn => {
      if (btn.id === `menu-tab-${category}`) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // 3. Filtrar las tarjetas de platillo de forma agrupada
    const items = document.querySelectorAll('.menu-card-3d');
    items.forEach(item => {
      const itemCategory = item.getAttribute('data-category');
      
      let isVisible = false;
      if (category === 'all') {
        isVisible = true;
      } else if (category === 'bebidas') {
        // Bebidas incluye firmas ('signature') y espresso bar clásico ('espresso')
        isVisible = (itemCategory === 'signature' || itemCategory === 'espresso');
      } else if (category === 'comida') {
        // Comida incluye toda la repostería y alimentos salados ('pastry')
        isVisible = (itemCategory === 'pastry');
      }
      
      if (isVisible) {
        item.style.display = 'block';
        setTimeout(() => {
          item.style.opacity = '1';
          item.style.transform = 'scale(1) translateY(0)';
        }, 50);
      } else {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.8) translateY(10px)';
        setTimeout(() => {
          item.style.display = 'none';
        }, 300);
      }
    });
  };
}

/* ==========================================================================
   4. SIMULACIONES DE ACCIONES Y BOTONES EN 3D
   ========================================================================== */

// Sistema de Toasts (Notificaciones flotantes)
function showToast(message, icon = '✨') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  const toastIcon = toast.querySelector('.toast-icon');
  
  if (!toast || !toastMsg) return;
  
  toastMsg.textContent = message;
  if (toastIcon) toastIcon.textContent = icon;
  
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// Copiar Plus Code al Portapapeles
window.copyPlusCode = function() {
  const plusCode = document.getElementById('plus-code-value').textContent;
  
  navigator.clipboard.writeText(plusCode).then(() => {
    showToast('¡Código Plus copiado al portapapeles!', '📋');
  }).catch(err => {
    // Fallback si Clipboard API falla
    const tempInput = document.createElement('input');
    tempInput.value = plusCode;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast('¡Código Plus copiado al portapapeles!', '📋');
  });
};

// Botón "Guardar" Sitio
let isSaved = false;
window.savePlace = function() {
  const saveBtn = document.getElementById('btn-save');
  const label = document.getElementById('save-label');
  
  isSaved = !isSaved;
  
  if (isSaved) {
    saveBtn.classList.add('active');
    label.textContent = 'Guardado';
    showToast('¡Café Van Gogh guardado en tus sitios favoritos!', '💾');
  } else {
    saveBtn.classList.remove('active');
    label.textContent = 'Guardar';
    showToast('Quitado de tus sitios guardados', '🗑️');
  }
};

// Botón "Compartir" Sitio
window.sharePlace = function() {
  const shareData = {
    title: 'Café Van Gogh - Espresso Bar',
    text: 'Mira este increíble Espresso Bar temático en San Pedro Garza García: Café Van Gogh.',
    url: window.location.href
  };

  if (navigator.share) {
    navigator.share(shareData)
      .then(() => showToast('¡Enlace compartido con éxito!', '📤'))
      .catch((err) => console.log('Error sharing:', err));
  } else {
    // Fallback: Copiar enlace
    navigator.clipboard.writeText(window.location.href).then(() => {
      showToast('¡Enlace de la cafetería copiado al portapapeles!', '🔗');
    });
  }
};

// Botón "A mi celular"
window.sendToPhone = function() {
  showToast('¡Dirección y datos enviados a tu teléfono!', '📱');
};

/* ==========================================================================
   5. REAL INTERACTIVE SHOPPING CART SYSTEM
   ========================================================================== */
let cart = [];

function initCartSimulation() {
  const addBtns = document.querySelectorAll('.add-to-cart-btn');
  
  addBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      
      const card = btn.closest('.menu-card-3d') || btn.closest('.package-deal');
      if (!card) return;
      
      let name = 'Combo Experiencia';
      let priceVal = 135;
      let imgUrl = 'images/cafe_van_gogh_hero.png'; // Fallback
      
      if (card.querySelector('h3')) {
        name = card.querySelector('h3').textContent;
      }
      
      if (card.querySelector('.menu-card-price')) {
        const priceText = card.querySelector('.menu-card-price').textContent;
        priceVal = parseInt(priceText.replace('$', '')) || 0;
      } else if (card.querySelector('.new-price')) {
        const priceText = card.querySelector('.new-price').textContent;
        priceVal = parseInt(priceText.replace('$', '')) || 0;
      }
      
      if (card.querySelector('.menu-card-img')) {
        imgUrl = card.querySelector('.menu-card-img').src;
      }
      
      const id = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, '-');
      
      addToCart({ id, name, price: priceVal, img: imgUrl });
      
      // Animación en el botón: efecto squish temporal
      const front = btn.querySelector('.btn-3d-front');
      if (front) {
        front.style.transform = 'translateY(-1px) scale(0.95)';
        setTimeout(() => {
          front.style.transform = '';
        }, 150);
      }
    });
  });
}

function addToCart(item) {
  const existing = cart.find(i => i.id === item.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  
  showToast(`¡Añadido: ${item.name} al pedido!`, '🛒');
  updateCartUI();
}

window.openCart = function() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer && overlay) {
    drawer.classList.add('active');
    overlay.classList.add('active');
  }
};

window.closeCart = function() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer && overlay) {
    drawer.classList.remove('active');
    overlay.classList.remove('active');
  }
};

window.changeQty = function(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
  } else {
    updateCartUI();
  }
};

window.removeFromCart = function(id) {
  const item = cart.find(i => i.id === id);
  const name = item ? item.name : 'Artículo';
  cart = cart.filter(i => i.id !== id);
  showToast(`Eliminado: ${name}`, '🗑️');
  updateCartUI();
};

function updateCartUI() {
  const container = document.getElementById('cart-items-container');
  const totalPriceElem = document.getElementById('cart-total-price');
  const badgeElem = document.getElementById('floating-cart-badge');
  
  if (!container || !totalPriceElem || !badgeElem) return;
  
  // Calcular totales
  let totalQty = 0;
  let totalPrice = 0;
  
  cart.forEach(item => {
    totalQty += item.qty;
    totalPrice += item.price * item.qty;
  });
  
  // Actualizar indicador flotante
  badgeElem.textContent = totalQty;
  if (totalQty > 0) {
    badgeElem.style.transform = 'scale(1.2)';
    setTimeout(() => { badgeElem.style.transform = 'scale(1)'; }, 200);
  }
  
  // Actualizar precio total
  totalPriceElem.textContent = `$${totalPrice.toFixed(2)}`;
  
  // Dibujar lista
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-message">
        <p>Tu paleta de sabor está vacía 🎨</p>
        <span>¡Añade algunas especialidades del menú para comenzar!</span>
      </div>
    `;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <h5>${item.name}</h5>
          <span class="cart-item-price">$${item.price}</span>
        </div>
        <div class="cart-item-controls">
          <button class="cart-qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
          <span class="cart-qty-val">${item.qty}</span>
          <button class="cart-qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
        <button class="cart-remove-btn" onclick="removeFromCart('${item.id}')" title="Eliminar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `).join('');
  }
}

window.checkoutWhatsApp = function() {
  if (cart.length === 0) {
    showToast('Tu pedido está vacío', '⚠️');
    return;
  }
  
  let totalPrice = 0;
  let itemsText = '';
  
  cart.forEach(item => {
    totalPrice += item.price * item.qty;
    itemsText += `• ${item.qty} x ${item.name} ($${(item.price * item.qty).toFixed(2)})\n`;
  });
  
  const textMessage = `☕ *NUEVO PEDIDO - CAFÉ VAN GOGH* 🌻\n` +
                      `------------------------------------------\n` +
                      `Hola! Me gustaría realizar el siguiente pedido para ordenar:\n\n` +
                      `*Detalle de Platillos:*\n` +
                      `${itemsText}\n` +
                      `------------------------------------------\n` +
                      `*Total del Pedido: $${totalPrice.toFixed(2)}*\n\n` +
                      `*Método de Entrega:* Favor de confirmar si es para Consumo en Local (Dine-in) o para Llevar (Takeaway).\n\n` +
                      `¡Muchas gracias! 🎨`;
                      
  const encodedText = encodeURIComponent(textMessage);
  const waUrl = `https://wa.me/528118012202?text=${encodedText}`;
  
  window.open(waUrl, '_blank');
};

window.checkoutCall = function() {
  window.location.href = 'tel:8118012202';
};
