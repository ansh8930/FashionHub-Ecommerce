require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
    {
        "name": "Classic Cotton Tee",
        "category": "Men",
        "price": 699,
        "mrp": 1299,
        "imageUrl": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Straight Fit Denim",
        "category": "Men",
        "price": 1499,
        "mrp": 2499,
        "imageUrl": "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Street Runner Sneakers",
        "category": "Footwear",
        "price": 1999,
        "mrp": 3499,
        "imageUrl": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Editorial Casual Look",
        "category": "Women",
        "price": 1799,
        "mrp": 2999,
        "imageUrl": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Minimal Wristwatch",
        "category": "Accessories",
        "price": 1299,
        "mrp": 2199,
        "imageUrl": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Everyday Shoulder Bag",
        "category": "Accessories",
        "price": 1199,
        "mrp": 1999,
        "imageUrl": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Utility Jacket",
        "category": "Men",
        "price": 2499,
        "mrp": 3999,
        "imageUrl": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    },
    {
        "name": "Weekend Dress",
        "category": "Women",
        "price": 1599,
        "mrp": 2599,
        "imageUrl": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&q=85",
        "stock": 20,
        "brand": "FH Studio",
        "description": "Everyday style collection"
    }
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    try {
        for (const product of products) {
            await Product.updateOne({ name: product.name, brand: product.brand }, { $setOnInsert: product }, { upsert: true });
        }
        console.log('Demo catalogue ready');
    } finally {
        await mongoose.disconnect();
    }
}
seed().catch(error => { console.error(error); process.exitCode = 1; });
