const crypto = require('crypto');

// An order reference looks like TT-<random>-<items>-<total in kobo>-<signature>, e.g. TT-9f2c…-1x2_4x1-6600000-ab12….
// The signature is made with the secret key, so nobody can change the items or the price, or invent an order.
const PATTERN = /^(TT-[0-9a-f]{16}-(\d+x\d+(?:_\d+x\d+)*)-(\d+))-([0-9a-f]{32})$/;

function sign(body, secretKey) {
    return crypto.createHmac('sha256', secretKey).update(`order:${body}`).digest('hex').slice(0, 32);
}

function createOrderRef(items, totalKobo, secretKey) {
    const list = items.map(({ id, quantity }) => `${id}x${quantity}`).join('_');
    const body = `TT-${crypto.randomBytes(8).toString('hex')}-${list}-${totalKobo}`;
    return `${body}-${sign(body, secretKey)}`;
}

// Returns the items and the total in kobo that must be paid for them, or null if we didn't issue the order.
function readOrderRef(ref, secretKey) {
    const match = PATTERN.exec(ref || '');
    if (!match) return null;
    const [, body, list, total, signature] = match;
    const expected = sign(body, secretKey);
    // Constant-time, so response times don't give the signature away a character at a time.
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    const items = list.split('_').map(item => {
        const [id, quantity] = item.split('x').map(Number);
        return { id, quantity };
    });
    return { items, totalKobo: Number(total) };
}

module.exports = { createOrderRef, readOrderRef };
