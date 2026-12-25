// Run with: node --test
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { priceOrder } = require('../js/catalog.js');
const { createOrderRef, readOrderRef } = require('../netlify/lib/order-ref.js');
const createOrder = require('../netlify/functions/create-order.js').handler;
const verify = require('../netlify/functions/verify-flutterwave-payment.js').handler;

const KEY = 'made-up-key-for-tests';
const realFetch = globalThis.fetch;
let calls, emails, resend;

function flutterwaveSays(data, { ok = true, status = 'success' } = {}) {
    globalThis.fetch = async (url, options) => {
        calls.push(url);
        if (url.startsWith('https://api.resend.com')) return resend(options);
        return { ok, json: async () => ({ status, data }) };
    };
}
const order = async items => {
    const res = await createOrder({ httpMethod: 'POST', body: JSON.stringify({ items }) });
    return { status: res.statusCode, ...JSON.parse(res.body) };
};
const check = async query => {
    const res = await verify({ queryStringParameters: query });
    return { status: res.statusCode, ...JSON.parse(res.body) };
};
const paid = (tx_ref, extra) => ({ status: 'successful', currency: 'NGN', amount: 12900, tx_ref, ...extra });

beforeEach(() => {
    calls = [];
    emails = [];
    resend = options => { emails.push(options); return { ok: true }; };
    delete process.env.RESEND_API_KEY;
    delete process.env.ORDERS_EMAIL;
    process.env.FLUTTERWAVE_SECRET_KEY = KEY;
    globalThis.fetch = async () => { throw new Error('unexpected call'); };
});
afterEach(() => { globalThis.fetch = realFetch; });

test('prices an order in kobo, with 7.5% VAT', () => {
    assert.deepEqual(priceOrder([{ id: 1, quantity: 1 }, { id: 2, quantity: 2 }]),
        { subtotal: 2800000, tax: 210000, total: 3010000 });
});

test('refuses carts the shop could never produce', () => {
    for (const items of [undefined, null, [], {}, [null], [{ id: 999, quantity: 1 }], [{ id: '1', quantity: 1 }],
        [{ id: 1, quantity: 0 }], [{ id: 1, quantity: -5 }], [{ id: 1, quantity: 0.01 }], [{ id: 1, quantity: 100 }],
        [{ id: 1, quantity: 1 }, { id: 1, quantity: 1 }]]) {
        assert.equal(priceOrder(items), null, JSON.stringify(items));
    }
});

test('create-order ignores any price the browser sends', async () => {
    const res = await order([{ id: 1, quantity: 1, price: 1 }]);
    assert.equal(res.status, 200);
    assert.equal(res.amount, 12900);
    assert.deepEqual(readOrderRef(res.tx_ref, KEY), { items: [{ id: 1, quantity: 1 }], totalKobo: 1290000 });
});

test('create-order refuses bad requests', async () => {
    assert.equal((await createOrder({ httpMethod: 'GET' })).statusCode, 405);
    assert.equal((await createOrder({ httpMethod: 'POST', body: 'not json' })).statusCode, 400);
    assert.equal((await createOrder({ httpMethod: 'POST', body: 'null' })).statusCode, 400);
    assert.equal((await order([{ id: 999, quantity: 1 }])).status, 400);
    delete process.env.FLUTTERWAVE_SECRET_KEY;
    assert.equal((await order([{ id: 1, quantity: 1 }])).status, 500);
});

test('a full payment for a signed order is verified', async () => {
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    flutterwaveSays(paid(tx_ref));
    assert.equal((await check({ transaction_id: '123', tx_ref })).verified, true);
    assert.deepEqual(calls, ['https://api.flutterwave.com/v3/transactions/123/verify']);
});

test('a paid order is emailed once per reference, with what was bought and who bought it', async () => {
    Object.assign(process.env, { RESEND_API_KEY: 'made-up', ORDERS_EMAIL: 'orders@example.com' });
    const { tx_ref } = await order([{ id: 1, quantity: 1 }, { id: 5, quantity: 2 }]);
    flutterwaveSays(paid(tx_ref, { amount: 23650, customer: { name: 'Ada', email: 'ada@example.com', phone_number: '0800' } }));
    assert.equal((await check({ transaction_id: '123', tx_ref })).verified, true);
    assert.equal(emails.length, 1);
    assert.equal(emails[0].headers['Idempotency-Key'], tx_ref);
    const mail = JSON.parse(emails[0].body);
    assert.equal(mail.to, 'orders@example.com');
    assert.match(mail.subject, /23,650/);
    for (const part of ['1 x Piano Fundamentals Book', '2 x Drum Rudiments PDF', 'Ada', 'ada@example.com', '0800', tx_ref]) {
        assert.ok(mail.text.includes(part), part);
    }
});

test('an unpaid order is never emailed, and a failed email never fails a payment', async () => {
    Object.assign(process.env, { RESEND_API_KEY: 'made-up', ORDERS_EMAIL: 'orders@example.com' });
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    flutterwaveSays(paid(tx_ref, { amount: 100 }));
    await check({ transaction_id: '123', tx_ref });
    assert.equal(emails.length, 0);
    for (const failing of [() => ({ ok: false, status: 500 }), () => { throw new Error('down'); }]) {
        resend = failing;
        flutterwaveSays(paid(tx_ref));
        assert.equal((await check({ transaction_id: '123', tx_ref })).verified, true);
    }
});

test('underpaying fails, whatever amount the browser claims was expected', async () => {
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    flutterwaveSays(paid(tx_ref, { amount: 100 }));
    assert.equal((await check({ transaction_id: '123', tx_ref })).verified, false);
    assert.equal((await check({ transaction_id: '123', tx_ref, expected_amount: '100' })).verified, false);
});

test('a missing, invented or edited order is refused before Flutterwave is asked', async () => {
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    for (const ref of [undefined, '', 'TT-1766600000000', tx_ref.replace('-1290000-', '-100-'), tx_ref.replace('-1x1-', '-1x9-'),
        createOrderRef([{ id: 1, quantity: 1 }], 100, 'another-key')]) {
        assert.deepEqual(await check({ transaction_id: '123', tx_ref: ref }), { status: 400, verified: false, error: 'Unknown order.' });
    }
    assert.equal(calls.length, 0);
});

test('a payment made for a different order, currency or outcome fails', async () => {
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    const other = (await order([{ id: 1, quantity: 1 }])).tx_ref;
    for (const data of [paid(other), paid(tx_ref, { currency: 'USD' }), paid(tx_ref, { status: 'failed' }), paid(tx_ref, { amount: undefined }), null]) {
        flutterwaveSays(data);
        assert.equal((await check({ transaction_id: '123', tx_ref })).verified, false);
    }
    flutterwaveSays(paid(tx_ref), { ok: false });
    assert.equal((await check({ transaction_id: '123', tx_ref })).verified, false);
});

test('transaction ids that are not plain numbers never reach Flutterwave', async () => {
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    for (const id of [undefined, '', '../refunds', '1/2', '12a']) {
        assert.equal((await check({ transaction_id: id, tx_ref })).status, 400);
    }
    assert.equal(calls.length, 0);
});

test('if Flutterwave cannot be reached, nothing is confirmed', async () => {
    const { tx_ref } = await order([{ id: 1, quantity: 1 }]);
    assert.deepEqual(await check({ transaction_id: '123', tx_ref }), { status: 502, verified: false, error: 'Could not reach Flutterwave.' });
});
