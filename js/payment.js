// Test key for now — swap for the Live public key once you're ready to accept
// real payments. Public keys are safe to expose in client-side code.
const FLUTTERWAVE_PUBLIC_KEY = 'FLWPUBK_TEST-74e4d391e4e51d4ee4a57d7acb3e5353-X';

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

function getOrderTotal() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return subtotal + subtotal * 0.1;
}

// Setup payment form
function setupPaymentForm() {
    const paymentForm = document.getElementById('payment-form');

    paymentForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = document.getElementById('customer-name').value.trim();
        const email = document.getElementById('customer-email').value.trim();
        const phone = document.getElementById('customer-phone').value.trim();

        if (!name || !email || !phone) {
            alert('Please fill in your name, email and phone number');
            return;
        }

        startFlutterwaveCheckout({ name, email, phone });
    });
}

function startFlutterwaveCheckout(customer) {
    const amount = Math.round(getOrderTotal() * 100) / 100;
    const txRef = `TT-${Date.now()}`;

    const payBtn = document.getElementById('pay-btn');
    payBtn.disabled = true;
    payBtn.textContent = 'Opening secure checkout...';

    FlutterwaveCheckout({
        public_key: FLUTTERWAVE_PUBLIC_KEY,
        tx_ref: txRef,
        amount: amount,
        currency: 'NGN',
        payment_options: 'card,banktransfer,ussd',
        customer: {
            email: customer.email,
            phone_number: customer.phone,
            name: customer.name
        },
        customizations: {
            title: 'T&T Music Academy',
            description: 'Payment for order',
            logo: `${window.location.origin}/images/tt-logo.png`
        },
        callback: function(response) {
            verifyPayment(response.transaction_id, txRef, amount);
        },
        onclose: function() {
            payBtn.disabled = false;
            payBtn.textContent = 'Pay Now';
        }
    });
}

// Ask our own server (Netlify Function) to confirm the transaction with
// Flutterwave before we trust it — never trust the client-side callback alone.
function verifyPayment(transactionId, txRef, expectedAmount) {
    const payBtn = document.getElementById('pay-btn');
    const statusEl = document.getElementById('payment-status');

    payBtn.textContent = 'Verifying payment...';

    const params = new URLSearchParams({
        transaction_id: transactionId,
        tx_ref: txRef,
        expected_amount: expectedAmount
    });

    fetch(`/.netlify/functions/verify-flutterwave-payment?${params.toString()}`)
        .then(res => res.json())
        .then(result => {
            if (result.verified) {
                showPaymentStatus('success', 'Payment successful! Thank you for your purchase.');
                cart = [];
                saveCart();
                updateCartCount();
                setTimeout(() => { window.location.href = 'index.html'; }, 2500);
            } else {
                showPaymentStatus('error', 'We could not verify your payment. If you were charged, please contact us with your transaction reference: ' + txRef);
                payBtn.disabled = false;
                payBtn.textContent = 'Pay Now';
            }
        })
        .catch(() => {
            showPaymentStatus('error', 'We could not confirm your payment right now. If you were charged, please contact us with your transaction reference: ' + txRef);
            payBtn.disabled = false;
            payBtn.textContent = 'Pay Now';
        });
}

function showPaymentStatus(type, message) {
    const statusEl = document.getElementById('payment-status');
    statusEl.hidden = false;
    statusEl.className = `payment-status ${type}`;
    statusEl.textContent = message;
}
