
import { register as registerUser } from '../services/user.service.js';

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */

export const register = async (req, res) => {
    const body = req.body;

    // Verificar que el body sea un objeto válido
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({
            status: 'error',
            message: 'El body de la solicitud es inválido'
        });
    }

    const { first_name, last_name, email, password } = body;

    // Validar presencia y tipo de los campos
    if (
        typeof first_name !== 'string' ||
        !first_name.trim() ||
        typeof last_name !== 'string' ||
        !last_name.trim() ||
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        return res.status(400).json({
            status: 'error',
            message: 'Faltan campos obligatorios'
        });
    }

    // Validar longitud mínima de contraseña
    const minPasswordLength = 8;

    if (password.length < minPasswordLength) {
        return res.status(400).json({
            status: 'error',
            message: `La contraseña debe tener al menos ${minPasswordLength} caracteres`
        });
    }

    // Eliminar espacios al principio y al final del email
    const trimmedEmail = email.trim();

    // No permitir espacios dentro del email
    if (/\s/.test(trimmedEmail)) {
        return res.status(400).json({
            status: 'error',
            message: 'El email no puede contener espacios'
        });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
        return res.status(400).json({
            status: 'error',
            message: 'El formato del email es inválido'
        });
    }

    try {
        const newUser = await registerUser({
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            email: trimmedEmail,
            password
        });

        // Email duplicado
        if (!newUser) {
            return res.status(409).json({
                status: 'error',
                message: 'El email ya está registrado'
            });
        }

        return res.status(201).json({
            data: newUser
        });

    } catch (error) {
        // También manejar duplicados que puedan ocurrir
        // por una condición de carrera en MongoDB
        if (error.code === 11000) {
            return res.status(409).json({
                status: 'error',
                message: 'El email ya está registrado'
            });
        }

        return res.status(500).json({
            status: 'error',
            message: 'Error interno del servidor'
        });
    }
};
