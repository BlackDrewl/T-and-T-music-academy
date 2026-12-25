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

    const tax = subtotal * VAT_PERCENT / 100;
    const total = subtotal + tax;

    orderSubtotal.textContent = subtotal.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    orderTax.textContent = tax.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    orderTotal.textContent = total.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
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

// Our server prices the cart from the shop's own list and signs the order, so the amount can't be edited here.
async function createOrder() {
    const items = cart.map(({ id, quantity }) => ({ id, quantity }));
    const res = await fetch('/.netlify/functions/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
    });
    const order = await res.json();
    if (!res.ok) throw new Error(order.error);
    return order;
}

async function startFlutterwaveCheckout(customer) {
    const payBtn = document.getElementById('pay-btn');
    payBtn.disabled = true;
    payBtn.textContent = 'Opening secure checkout...';

    let order;
    try {
        order = await createOrder();
    } catch {
        showPaymentStatus('error', 'We could not start your checkout. You have not been charged. Please check your cart and try again.');
        payBtn.disabled = false;
        payBtn.textContent = 'Pay Now';
        return;
    }
    const { tx_ref: txRef, amount } = order;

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
            verifyPayment(response.transaction_id, txRef);
        },
        onclose: function() {
            payBtn.disabled = false;
            payBtn.textContent = 'Pay Now';
        }
    });
}

// Ask our own server (Netlify Function) to confirm the transaction with
// Flutterwave before we trust it — never trust the client-side callback alone.
function verifyPayment(transactionId, txRef) {
    const payBtn = document.getElementById('pay-btn');
    const statusEl = document.getElementById('payment-status');

    payBtn.textContent = 'Verifying payment...';

    const params = new URLSearchParams({
        transaction_id: transactionId,
        tx_ref: txRef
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
