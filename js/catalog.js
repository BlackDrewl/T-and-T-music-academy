// The shop's prices, used by the pages and by the payment functions, so both always agree.
const products = [
    {
        id: 1,
        name: "Piano Fundamentals Book",
        category: "sheet-music",
        instrument: "piano",
        difficulty: "beginner",
        price: 12000,
        image: "piano.webp",
        description: "Complete beginner's guide to piano with exercises and songs"
    },
    {
        id: 2,
        name: "Jazz Guitar Basics",
        category: "backing-tracks",
        instrument: "guitar",
        difficulty: "intermediate",
        price: 8000,
        image: "guitar-body.webp",
        description: "10 professional jazz backing tracks in various styles"
    },
    {
        id: 3,
        name: "Violin Technique Exercises",
        category: "exercises",
        instrument: "violin",
        difficulty: "advanced",
        price: 9500,
        image: "violin.webp",
        description: "Advanced technical exercises for violin mastery"
    },
    {
        id: 4,
        name: "Vocal Warmups Course",
        category: "courses",
        instrument: "voice",
        difficulty: "beginner",
        price: 18000,
        image: "microphone.webp",
        description: "Daily warmup routines for singers of all levels"
    },
    {
        id: 5,
        name: "Drum Rudiments PDF",
        category: "sheet-music",
        instrument: "drums",
        difficulty: "beginner",
        price: 5000,
        image: "drums.webp",
        description: "Essential drum rudiments with practice exercises"
    },
    {
        id: 6,
        name: "Blues Piano Course",
        category: "courses",
        instrument: "piano",
        difficulty: "intermediate",
        price: 25000,
        image: "piano-keys.webp",
        description: "Learn blues piano from basics to advanced techniques"
    }
];

const VAT_PERCENT = 7.5;
const MAX_QUANTITY = 99;

// Works in kobo (whole numbers), so naira totals never pick up rounding errors.
// Returns null if any item isn't in the shop or has an impossible quantity.
function priceOrder(items) {
    if (!Array.isArray(items) || items.length === 0 || items.length > products.length) return null;

    const seen = new Set();
    let subtotal = 0;
    for (const item of items) {
        const product = products.find(p => p.id === item?.id);
        const validQuantity = Number.isInteger(item?.quantity) && item.quantity >= 1 && item.quantity <= MAX_QUANTITY;
        if (!product || !validQuantity || seen.has(product.id)) return null;
        seen.add(product.id);
        subtotal += product.price * 100 * item.quantity;
    }

    const tax = Math.round(subtotal * VAT_PERCENT / 100);
    return { subtotal, tax, total: subtotal + tax };
}

// Node (the payment functions) loads this file too; browsers have no `module`.
if (typeof module !== 'undefined') {
    module.exports = { products, priceOrder, MAX_QUANTITY };
}
