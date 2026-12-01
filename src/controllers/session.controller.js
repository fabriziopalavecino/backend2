import { register as registerUser } from '../services/user.service.js';

/**
 * @param {import("express").Request} req 
 * @param {import("express").Response} res 
 */

export const register = async (req, res) => {

    const { first_name, last_name, email, password } = req.body

    if (!first_name || !last_name || !email || !password || typeof email !== 'string' ||
        typeof password !== 'string') {
        return res.status(400).json({
            status: "error",
            message: "Faltan campos obligatorios"
        })
    }

    const minPasswordLength = 8;

    if (password.length < minPasswordLength) {
        return res.status(400).json({
            status: "error",
            message: `La contraseña debe tener al menos ${minPasswordLength} caracteres`
        });
    }

    if (/\s/.test(email)) {
        return res.status(400).json({
            status: "error",
            message: "El email no puede contener espacios"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            status: "error",
            message: "El formato del email es inválido"
        });
    }

    try {
        const newUser = await registerUser(req.body);

        if (!newUser) {
            return res.status(409).json({
                status: "error",
                message: "El email ya está registrado"
            });
        }

        return res.status(201).json({ data: newUser });

    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: "Error interno del servidor"
        });
    }
}