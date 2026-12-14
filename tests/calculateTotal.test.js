const calculateTotal = require('../utils/calculateTotal');

test('calculates cart total correctly', () => {
    const items = [
        { price: 500, quantity: 2 },
        { price: 1200, quantity: 1 }
    ];

    expect(calculateTotal(items)).toBe(2200);
});
