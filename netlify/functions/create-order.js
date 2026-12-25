// Prices the cart on the server and signs the order, before checkout opens.
// The browser sends only product ids and quantities; it never gets to say what they cost.
const { priceOrder } = require('../../js/catalog.js');
const { createOrderRef } = require('../lib/order-ref.js');

const reply = (statusCode, body) => ({
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body)
});

exports.handler = async function(event) {
    if (event.httpMethod !== 'POST') return reply(405, { error: 'Use POST.' });

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) return reply(500, { error: 'Server is not configured for payments yet.' });

    let items;
    try {
        items = JSON.parse(event.body).items;
    } catch {
        return reply(400, { error: 'Invalid order.' });
    }

    const price = priceOrder(items);
    if (!price) return reply(400, { error: 'Something in the cart is no longer available.' });

    return reply(200, {
        tx_ref: createOrderRef(items, price.total, secretKey),
        amount: price.total / 100
    });
};
