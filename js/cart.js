// Initialize cart
let cart = [];
try {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
} catch {
    cart = [];
}

// A saved cart can be old, so take names and prices from the shop's current list and drop anything no longer sold.
function refreshCart() {
    cart = cart.flatMap(({ id, quantity }) => {
        const product = products.find(p => p.id === id);
        if (!product || !Number.isInteger(quantity) || quantity < 1) return [];
        return [{ id, name: product.name, price: product.price, quantity: Math.min(quantity, MAX_QUANTITY) }];
    });
}
refreshCart();

// The item's photo, or an icon on a coloured tile if it has none.
function pictureOf({ image, instrument }, icon = 'fa-music') {
    if (!image) return `<div class="media-tile"><i class="fas ${icon}"></i></div>`;
    const alt = instrument === 'voice' ? 'Microphone' : instrument[0].toUpperCase() + instrument.slice(1);
    return `<img src="images/instruments/${image}" alt="${alt}" width="900" height="600" loading="lazy">`;
}

function updateCartCount() {
    const countElements = document.querySelectorAll('#cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    countElements.forEach(element => {
        element.textContent = totalItems;
    });
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity = Math.min(existingItem.quantity + 1, MAX_QUANTITY);
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    updateCartCount();
    saveCart();

    showToast(`${product.name} has been added to your cart!`);
}

// Show a brief, non-blocking toast notification
function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// Load cart items on cart page
function loadCartItems() {
    const cartItemsList = document.getElementById('cart-items-list');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartTax = document.getElementById('cart-tax');
    const cartTotal = document.getElementById('cart-total');
    
    cartItemsList.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsList.innerHTML = '<tr><td colspan="5" style="text-align: center;">Your cart is empty</td></tr>';
        cartSubtotal.textContent = '₦0.00';
        cartTax.textContent = '₦0.00';
        cartTotal.textContent = '₦0.00';
        return;
    }
    
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="cart-item">
                    ${pictureOf(products.find(p => p.id === item.id))}
                    <div>
                        <h4>${item.name}</h4>
                        <p>${item.price.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</p>
                    </div>
                </div>
            </td>
            <td data-label="Price">${item.price.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</td>
            <td data-label="Quantity">
                <div class="quantity-control">
                    <button class="decrease-quantity" data-id="${item.id}">-</button>
                    <input type="number" value="${item.quantity}" min="1" max="${MAX_QUANTITY}" class="quantity-input" data-id="${item.id}">
                    <button class="increase-quantity" data-id="${item.id}">+</button>
                </div>
            </td>
            <td data-label="Total">${itemTotal.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</td>
            <td data-label="Remove"><i class="fas fa-trash remove-item" data-id="${item.id}"></i></td>
        `;
        cartItemsList.appendChild(row);
    });
    
    const tax = subtotal * VAT_PERCENT / 100;
    const total = subtotal + tax;

    cartSubtotal.textContent = subtotal.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    cartTax.textContent = tax.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    cartTotal.textContent = total.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    
    // Setup cart item event listeners
    setupCartItemListeners();
}

// Setup cart item event listeners
function setupCartItemListeners() {
    // Quantity decrease buttons
    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            updateCartItemQuantity(productId, -1);
        });
    });
    
    // Quantity increase buttons
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            updateCartItemQuantity(productId, 1);
        });
    });
    
    // Quantity inputs
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const newQuantity = parseInt(this.value);
            
            if (!(newQuantity >= 1)) {
                this.value = 1;
                updateCartItemQuantity(productId, 0, 1);
                return;
            }
            
            updateCartItemQuantity(productId, 0, newQuantity);
        });
    });
    
    // Remove item buttons
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            removeCartItem(productId);
        });
    });
}

// Update cart item quantity
function updateCartItemQuantity(productId, change, newQuantity = null) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    if (newQuantity !== null) {
        item.quantity = newQuantity;
    } else {
        item.quantity += change;
        
        if (item.quantity < 1) {
            item.quantity = 1;
        }
    }
    item.quantity = Math.min(item.quantity, MAX_QUANTITY);
    
    // If quantity is 0, remove the item
    if (item.quantity === 0) {
        removeCartItem(productId);
        return;
    }
    
    saveCart();
    loadCartItems();
    updateCartCount();
}

// Remove item from cart
function removeCartItem(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    loadCartItems();
    updateCartCount();
}

// Initialize on every page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();

    if (document.querySelector('#cart-items-list')) {
        loadCartItems();
    }

    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            window.location.href = 'payment.html';
        });
    }

    // Mobile nav toggle
    const navToggle = document.getElementById('navToggle');
    const siteNav = document.getElementById('siteNav');
    if (navToggle && siteNav) {
        navToggle.addEventListener('click', function() {
            const isOpen = siteNav.classList.toggle('open');
            navToggle.classList.toggle('open', isOpen);
            navToggle.setAttribute('aria-expanded', isOpen);
        });
    }
});