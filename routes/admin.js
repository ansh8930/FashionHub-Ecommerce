const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { wrap, ensureAuthenticated, ensureAdmin, positiveInt, money, validId, loginLimiter } = require('../middleware/common');

// 10. Admin dashboard and product management
router.get('/admin', ensureAdmin, wrap(async (req, res) => {
    const products = await Product.find().sort({ _id: -1 }).lean();
    const orders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(30)
        .lean();

    res.render('admin', { products, orders });
}));

router.post('/admin/products', ensureAdmin, wrap(async (req, res) => {
    const { name, description, price, stock, brand, category, imageUrl, mrp } = req.body;

    const invalidProduct =
        typeof name !== 'string' || !name.trim() ||
        !money(price) ||
        !Number.isSafeInteger(Number(stock)) || Number(stock) < 0;

    if (invalidProduct) {
        return res.status(400).send('Invalid product');
    }

    await Product.create({
        name: name.trim(),
        description: typeof description === 'string' ? description : '',
        brand: typeof brand === 'string' ? brand.trim() : 'FashionHub',
        category: ['Men', 'Women', 'Footwear', 'Accessories'].includes(category) ? category : '',
        imageUrl: typeof imageUrl === 'string' && /^https:\/\//.test(imageUrl) ? imageUrl : '',
        mrp: money(mrp) ? Number(mrp) : 0,
        price: Number(price),
        stock: Number(stock)
    });

    res.redirect('/admin');
}));

router.post('/admin/products/:id/delete', ensureAdmin, wrap(async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).send('Invalid ID');
    }

    await Product.findByIdAndDelete(req.params.id);
    res.redirect('/admin');
}));

module.exports = router;
