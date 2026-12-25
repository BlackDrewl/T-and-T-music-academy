const { products } = require('../../js/catalog.js');

// Emails me each paid order. Never throws: the buyer has already paid, so a failed email must not look like a failed payment.
async function emailOrder({ items, payment }) {
    const { RESEND_API_KEY: key, ORDERS_EMAIL: to } = process.env;
    if (!key || !to) return false;

    const { name, email, phone_number: phone } = payment.customer || {};
    const total = Number(payment.amount).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
    const text = [
        ...items.map(({ id, quantity }) => `${quantity} x ${products.find(p => p.id === id)?.name ?? `Item ${id}`}`),
        '',
        `Paid: ${total}, VAT included`,
        `Buyer: ${name || 'no name given'}`,
        `Email: ${email || 'none'}`,
        `Phone: ${phone || 'none'}`,
        `Reference: ${payment.tx_ref}`
    ].join('\n');

    try {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${key}`,
                'Content-Type': 'application/json',
                // The page can ask for the same payment to be checked twice; Resend sends one email per key.
                'Idempotency-Key': payment.tx_ref
            },
            body: JSON.stringify({ from: 'T&T Music Academy <onboarding@resend.dev>', to, subject: `New order: ${total}`, text }),
            signal: AbortSignal.timeout(5000)
        });
        if (!response.ok) console.warn(`Order email not sent: Resend answered ${response.status}`);
        return response.ok;
    } catch {
        console.warn('Order email not sent: Resend could not be reached');
        return false;
    }
}

module.exports = { emailOrder };
