process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'test_secret_with_more_than_32_characters';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/fashionhub_test';

const request = require('supertest');
const app = require('../app');

test('health endpoint works', async () => {
    const response = await request(app).get('/api/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('OK');
});
