import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll
} from 'vitest';

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/database.js';

beforeAll(async () => {
    await connectDB();
});

afterAll(async () => {
    await mongoose.disconnect();
});

describe('GET /api/users', () => {
    it('debería responder con estado 200 y una lista de usuarios sin contraseñas', async () => {
        const response = await request(app)
            .get('/api/users');

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.data)).toBe(true);

        response.body.data.forEach(user => {
            expect(user).not.toHaveProperty('password');
        });
    });
});