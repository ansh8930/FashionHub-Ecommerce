const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const { wrap, ensureAuthenticated, ensureAdmin, positiveInt, money, validId, loginLimiter } = require('../middleware/common');

// 9. Razorpay payment integration
const razorpay = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    })
    : null;

router.post('/payment/create', ensureAuthenticated, wrap(async (req, res) => {
    if (!razorpay) {
        return res.status(503).json({ error: 'Payments not configured' });
    }

    if (!validId(req.body.orderId)) {
        return res.status(400).json({ error: 'Invalid order' });
    }

    const order = await Order.findOne({
        _id: req.body.orderId,
        user: req.user._id,
        paymentStatus: 'Pending'
    });

    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (order.razorpayOrderId) {
    const existingOrder = await razorpay.orders.fetch(
        order.razorpayOrderId
    );

    if (existingOrder.status === 'paid') {
        return res.status(409).json({
            error: 'Payment already completed. Verification required.'
        });
    }

    if (
        !['created', 'attempted'].includes(existingOrder.status) ||
        existingOrder.amount !== Math.round(order.totalAmount * 100) ||
        existingOrder.currency !== 'INR'
    ) {
        return res.status(409).json({
            error: 'Existing payment order cannot be reused'
        });
    }

    return res.json({
        key: process.env.RAZORPAY_KEY_ID,
        orderId: existingOrder.id,
        amount: existingOrder.amount,
        currency: existingOrder.currency
    });
}

    const paymentOrder = await razorpay.orders.create({
        amount: Math.round(order.totalAmount * 100),
        currency: 'INR',
        receipt: order.id
    });

    order.razorpayOrderId = paymentOrder.id;
    await order.save();

    res.json({
        key: process.env.RAZORPAY_KEY_ID,
        orderId: paymentOrder.id,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency
    });
}));

router.post('/payment/verify', ensureAuthenticated, wrap(async (req, res) => {
    if (!razorpay) {
        return res.status(503).json({ error: 'Payments not configured' });
    }

    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body;

    const fields = [razorpay_order_id, razorpay_payment_id, razorpay_signature];
    if (!fields.every((value) => typeof value === 'string')) {
        return res.status(400).send('Invalid payment data');
    }

    const order = await Order.findOne({
        razorpayOrderId: razorpay_order_id,
        user: req.user._id
    });

    if (!order) return res.status(404).send('Order not found');
    if (order.paymentStatus === 'Paid') {
        return res.redirect('/orders/' + order.id);
    }

    const expected = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(order.razorpayOrderId + '|' + razorpay_payment_id)
        .digest('hex');

    const signatureIsValid = /^[a-f0-9]{64}$/i.test(razorpay_signature) &&
        crypto.timingSafeEqual(
            Buffer.from(expected, 'hex'),
            Buffer.from(razorpay_signature, 'hex')
        );

    if (!signatureIsValid) {
        return res.status(400).send('Invalid signature');
    }

    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    const paymentConfirmed =
        payment.order_id === order.razorpayOrderId &&
        payment.status === 'captured' &&
        payment.amount === Math.round(order.totalAmount * 100) &&
        payment.currency === 'INR';

    if (!paymentConfirmed) {
        return res.status(400).send('Payment not confirmed');
    }

    order.paymentStatus = 'Paid';
    order.status = 'Confirmed';
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    res.redirect('/orders/' + order.id);
}));

module.exports = router;
