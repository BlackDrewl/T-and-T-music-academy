// Initialize on payment page load
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('#payment-form')) {
        loadOrderSummary();
        setupPaymentForm();
    }
});

// Load order summary on payment page
function loadOrderSummary() {
    const orderItems = document.querySelector('.order-items');
    const orderSubtotal = document.getElementById('order-subtotal');
    const orderTax = document.getElementById('order-tax');
    const orderTotal = document.getElementById('order-total');
    
    orderItems.innerHTML = '';
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        orderItem.innerHTML = `
            <div class="media-tile"><i class="fas fa-music"></i></div>
            <div class="order-item-info">
                <h4>${item.name}</h4>
                <p>${item.quantity} x ${item.price.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</p>
            </div>
        `;
        orderItems.appendChild(orderItem);
    });

    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    orderSubtotal.textContent = subtotal.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    orderTax.textContent = tax.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    orderTotal.textContent = total.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
}

// Setup payment form
function setupPaymentForm() {
    const paymentForm = document.getElementById('payment-form');
    const paymentMethods = document.querySelectorAll('.payment-method');
    
    // Payment method selection
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            paymentMethods.forEach(m => m.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Form submission
    paymentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate form
        const cardNumber = document.getElementById('card-number').value;
        const expiryDate = document.getElementById('expiry-date').value;
        const cvv = document.getElementById('cvv').value;
        const cardName = document.getElementById('card-name').value;
        
        if (!cardNumber || !expiryDate || !cvv || !cardName) {
            alert('Please fill in all payment details');
            return;
        }
        
        // Simple validation for demo purposes
        if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
            alert('Please enter a valid 16-digit card number');
            return;
        }
        
        if (!/^\d{3,4}$/.test(cvv)) {
            alert('Please enter a valid CVV (3 or 4 digits)');
            return;
        }
        
        // Process payment (simulated)
        processPayment();
    });
}

// Simulate payment processing
function processPayment() {
    // Show loading state
    const submitBtn = document.querySelector('#payment-form button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';
    
    // Simulate API call
    setTimeout(() => {
        // For demo, we'll just show a success message
        alert('Payment successful! Thank you for your purchase.');
        
        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        
        // Redirect to confirmation page (which we would create in a real implementation)
        window.location.href = 'index.html';
    }, 2000);
}