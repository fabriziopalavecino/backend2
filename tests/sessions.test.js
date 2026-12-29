import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll,
    beforeEach,
    afterEach
} from 'vitest';

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB } from '../src/config/database.js';
import { UserModel } from '../src/models/user.js';
import { createHash, isValidPassword } from '../src/utils/hash.js';

const testEmail = 'prueba.preentrega2@example.com';
const testPassword = '12345678';

beforeAll(async () => {
    await connectDB();
});

beforeEach(async () => {
    // Limpiar el usuario de prueba antes de cada test
    await UserModel.deleteMany({ email: testEmail });
});

afterEach(async () => {
    // Limpiar el usuario de prueba después de cada test
    await UserModel.deleteMany({ email: testEmail });
});

afterAll(async () => {
    await mongoose.disconnect();
});

describe('POST /api/sessions/register', () => {

    it('debería registrar un usuario correctamente', async () => {
        const response = await request(app)
            .post('/api/sessions/register')
            .send({
                first_name: 'Juan',
                last_name: 'Perez',
                email: `  ${testEmail.toUpperCase()}  `,
                password: testPassword,
                role: 'admin'
            });

        expect(response.status).toBe(201);

        // El email debe estar normalizado
        expect(response.body.payload.email).toBe(testEmail);

        // La respuesta no debe incluir la contraseña
        expect(response.body.payload).not.toHaveProperty('password');

        // El usuario no puede elegir su propio rol
        expect(response.body.payload.role).toBe('user');

        // Verificar que se guardó en MongoDB
        const savedUser = await UserModel.findOne({
            email: testEmail
        });

        expect(savedUser).not.toBeNull();

        // La contraseña no debe estar en texto plano
        expect(savedUser.password).not.toBe(testPassword);

        // Verificar que bcrypt puede comparar la contraseña
        const passwordIsValid = await isValidPassword(
            testPassword,
            savedUser.password
        );

        expect(passwordIsValid).toBe(true);
    });

    it('debería responder 400 si faltan campos obligatorios', async () => {
        const response = await request(app)
            .post('/api/sessions/register')
            .send({
                first_name: 'Juan',
                email: testEmail,
                password: testPassword
            });

        expect(response.status).toBe(400);
    });

    it('debería responder 400 si la contraseña tiene menos de 8 caracteres', async () => {
        const response = await request(app)
            .post('/api/sessions/register')
            .send({
                first_name: 'Juan',
                last_name: 'Perez',
                email: testEmail,
                password: '123456'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'La contraseña debe tener al menos 8 caracteres'
        );
    });

    it('debería responder 400 si el email tiene formato inválido', async () => {
        const response = await request(app)
            .post('/api/sessions/register')
            .send({
                first_name: 'Juan',
                last_name: 'Perez',
                email: 'email-invalido',
                password: testPassword
            });

        expect(response.status).toBe(400);
    });

    it('debería responder 409 si el email ya está registrado', async () => {
        // Crear previamente un usuario con ese email
        const hashedPassword = await createHash(testPassword);

        await UserModel.create({
            first_name: 'Juan',
            last_name: 'Perez',
            email: testEmail,
            password: hashedPassword
        });

        const response = await request(app)
            .post('/api/sessions/register')
            .send({
                first_name: 'Juan',
                last_name: 'Perez',
                email: testEmail,
                password: testPassword
            });

        expect(response.status).toBe(409);
    });
});
