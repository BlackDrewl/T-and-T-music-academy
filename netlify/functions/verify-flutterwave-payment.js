// Confirms a Flutterwave transaction server-side before the site trusts it.
// The client-side checkout callback can be spoofed, so we re-check the
// transaction directly with Flutterwave using the secret key, which only
// ever lives in this function's environment, never in the browser.
exports.handler = async function(event) {
    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) {
        return {
            statusCode: 500,
            body: JSON.stringify({ verified: false, error: 'Server is not configured for payments yet.' })
        };
    }

    const { transaction_id, tx_ref, expected_amount } = event.queryStringParameters || {};
    if (!transaction_id) {
        return {
            statusCode: 400,
            body: JSON.stringify({ verified: false, error: 'Missing transaction_id.' })
        };
    }

    try {
        const response = await fetch(
            `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transaction_id)}/verify`,
            { headers: { Authorization: `Bearer ${secretKey}` } }
        );
        const result = await response.json();
        const data = result.data;

        const verified =
            response.ok &&
            result.status === 'success' &&
            data &&
            data.status === 'successful' &&
            data.currency === 'NGN' &&
            (!tx_ref || data.tx_ref === tx_ref) &&
            (!expected_amount || data.amount >= parseFloat(expected_amount) - 0.01);

        return {
            statusCode: 200,
            body: JSON.stringify({ verified })
        };
    } catch (err) {
        return {
            statusCode: 502,
            body: JSON.stringify({ verified: false, error: 'Could not reach Flutterwave.' })
        };
    }
};
