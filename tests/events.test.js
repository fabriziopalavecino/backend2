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

describe('GET /api/events', () => {
    it('debería responder con estado 200 y una lista de eventos', async () => {
        const response = await request(app)
            .get('/api/events');

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.data)).toBe(true);
    });
});

describe('POST /api/events', () => {
    it('debería rechazar un evento sin fecha', async () => {
        const response = await request(app)
            .post('/api/events')
            .send({
                title: 'Evento de prueba'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'La fecha del evento es obligatoria'
        );
    });
});