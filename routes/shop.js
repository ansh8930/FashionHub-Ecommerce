const express = require('express');
const router = express.Router();
const calculateTotal = require('../utils/calculateTotal');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const { wrap, ensureAuthenticated, ensureAdmin, positiveInt, money, validId, loginLimiter } = require('../middleware/common');

// 6. Products: search and pagination
router.get('/products', wrap(async (req, res) => {
    const q = typeof req.query.q === 'string'
        ? req.query.q.trim().slice(0, 80)
        : '';

    const escapedSearch = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const category = ['Men', 'Women', 'Footwear', 'Accessories'].includes(req.query.category) ? req.query.category : '';
    const filter = q
        ? { $or: [{ name: { $regex: escapedSearch, $options: 'i' } }, { brand: { $regex: escapedSearch, $options: 'i' } }] }
        : {};

    if (category) filter.category = category;

    const page = Math.max(
        1,
        Math.min(10000, Number.parseInt(req.query.page, 10) || 1)
    );

    const [products, count] = await Promise.all([
        Product.find(filter)
            .sort({ _id: -1 })
            .skip((page - 1) * 12)
            .limit(12)
            .lean(),
        Product.countDocuments(filter)
    ]);

    res.render('products', {
        products,
        q,
        category,
        page,
        pages: Math.ceil(count / 12)
    });
}));

// 7. Shopping cart
router.get('/cart', ensureAuthenticated, wrap(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id })
        .populate('items.product');

    const items = (cart?.items || []).filter((item) => item.product);
    const total = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
    );

    res.render('cart', { items, total });
}));

router.post('/cart/add', ensureAuthenticated, wrap(async (req, res) => {
    const { productId, quantity = '1' } = req.body;

    if (!validId(productId) || !positiveInt(quantity)) {
        return res.status(400).send('Invalid product or quantity');
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).send('Product not found');

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const item = cart.items.find(
        (entry) => String(entry.product) === String(productId)
    );

    const nextQty = (item?.quantity || 0) + Number(quantity);

    if (nextQty > product.stock) {
        return res.status(409).send('Not enough stock');
    }

    if (item) {
        item.quantity = nextQty;
    } else {
        cart.items.push({ product: productId, quantity: Number(quantity) });
    }

    await cart.save();
    res.redirect('/cart');
}));

router.post('/cart/remove', ensureAuthenticated, wrap(async (req, res) => {
    if (!validId(req.body.productId)) {
        return res.status(400).send('Invalid product');
    }

    await Cart.updateOne(
        { user: req.user._id },
        { $pull: { items: { product: req.body.productId } } }
    );

    res.redirect('/cart');
}));

// 8. Checkout and orders
router.post('/checkout', ensureAuthenticated, wrap(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id })
        .populate('items.product');

    if (!cart || !cart.items.length) {
        return res.status(400).send('Cart empty');
    }

    const items = [];

    for (const item of cart.items) {
        if (!item.product || item.quantity > item.product.stock) {
            return res.status(409).send('Stock changed; review your cart');
        }

        items.push({
            product: item.product._id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity
        });
    }

    const totalAmount = calculateTotal(items);

    if (totalAmount <= 0) {
        return res.status(400).send('Invalid order total');
    }

    const order = await Order.create({
        user: req.user._id,
        items,
        totalAmount
    });

    res.redirect('/orders/' + order.id);
}));

router.get('/orders', ensureAuthenticated, wrap(async (req, res) => {
    const orders = await Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .lean();

    res.render('orders', { orders });
}));

router.get('/orders/:id', ensureAuthenticated, wrap(async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).send('Invalid order ID');
    }

    const order = await Order.findOne({
        _id: req.params.id,
        user: req.user._id
    });

    if (!order) return res.status(404).send('Order not found');

    res.render('order', {
        order,
        paymentEnabled: Boolean(
            process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
        )
    });
}));

module.exports = router;
