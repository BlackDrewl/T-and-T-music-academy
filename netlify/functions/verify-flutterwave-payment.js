// Confirms a Flutterwave transaction server-side before the site trusts it.
// The browser's checkout callback can be faked, so we ask Flutterwave directly with the secret key,
// and compare the payment with the order create-order.js signed, never with an amount the browser sends.
const { readOrderRef } = require('../lib/order-ref.js');
const { emailOrder } = require('../lib/order-email.js');

const reply = (statusCode, body) => ({
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body)
});

exports.handler = async function(event) {
    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) return reply(500, { verified: false, error: 'Server is not configured for payments yet.' });

    const { transaction_id, tx_ref } = event.queryStringParameters || {};
    if (!/^\d+$/.test(transaction_id || '')) return reply(400, { verified: false, error: 'Missing transaction_id.' });

    const order = readOrderRef(tx_ref, secretKey);
    if (!order) return reply(400, { verified: false, error: 'Unknown order.' });

    try {
        const response = await fetch(
            `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
            { headers: { Authorization: `Bearer ${secretKey}` } }
        );
        const result = await response.json();
        const data = result.data;

        const verified = Boolean(
            response.ok &&
            result.status === 'success' &&
            data &&
            data.status === 'successful' &&
            data.currency === 'NGN' &&
            data.tx_ref === tx_ref &&
            Math.round(Number(data.amount) * 100) >= order.totalKobo
        );

        if (verified) await emailOrder({ items: order.items, payment: data });

        return reply(200, { verified });
    } catch {
        return reply(502, { verified: false, error: 'Could not reach Flutterwave.' });
    }
};
