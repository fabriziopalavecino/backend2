import { generateToken } from '../utils/jwt.js';
import { env } from '../config/config.js';

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */



// export const register = async (req, res) => {
//     const body = req.body;

//     // Verificar que el body sea un objeto válido
//     if (!body || typeof body !== 'object' || Array.isArray(body)) {
//         return res.status(400).json({
//             status: 'error',
//             message: 'El body de la solicitud es inválido'
//         });
//     }

//     const { first_name, last_name, email, password } = body;

//     // Validar presencia y tipo de los campos
//     if (
//         typeof first_name !== 'string' ||
//         !first_name.trim() ||
//         typeof last_name !== 'string' ||
//         !last_name.trim() ||
//         typeof email !== 'string' ||
//         !email.trim() ||
//         typeof password !== 'string' ||
//         !password
//     ) {
//         return res.status(400).json({
//             status: 'error',
//             message: 'Faltan campos obligatorios'
//         });
//     }

//     // Validar longitud mínima de contraseña
//     const minPasswordLength = 8;

//     if (password.length < minPasswordLength) {
//         return res.status(400).json({
//             status: 'error',
//             message: `La contraseña debe tener al menos ${minPasswordLength} caracteres`
//         });
//     }

//     // Eliminar espacios al principio y al final del email
//     const trimmedEmail = email.trim();

//     // No permitir espacios dentro del email
//     if (/\s/.test(trimmedEmail)) {
//         return res.status(400).json({
//             status: 'error',
//             message: 'El email no puede contener espacios'
//         });
//     }

//     // Validar formato de email
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     if (!emailRegex.test(trimmedEmail)) {
//         return res.status(400).json({
//             status: 'error',
//             message: 'El formato del email es inválido'
//         });
//     }

//     try {
//         const newUser = await registerUser({
//             first_name: first_name.trim(),
//             last_name: last_name.trim(),
//             email: trimmedEmail,
//             password
//         });

//         // Email duplicado
//         if (!newUser) {
//             return res.status(409).json({
//                 status: 'error',
//                 message: 'El email ya está registrado'
//             });
//         }

//         return res.status(201).json({
//             data: newUser
//         });

//     } catch (error) {
//         // También manejar duplicados que puedan ocurrir
//         // por una condición de carrera en MongoDB
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 status: 'error',
//                 message: 'El email ya está registrado'
//             });
//         }

//         return res.status(500).json({
//             status: 'error',
//             message: 'Error interno del servidor'
//         });
//     }
// };

export const registerResponse = async (req, res) => {
    res.status(201).json({
        status: 'success',
        message: 'Usuario registrado exitosamente',
        payload: {
            id: req.user._id,
            first_name: req.user.first_name,
            last_name: req.user.last_name,
            email: req.user.email,
            role: req.user.role
        }
    })
}   

// export const login = async (req, res) => {
//     const { email, password } = req.body || {};

//     if (
//         typeof email !== 'string' ||
//         !email.trim() ||
//         typeof password !== 'string' ||
//         !password
//     ) {
//         return res.status(400).json({
//             status: 'error',
//             message: 'Faltan campos obligatorios'
//         });
//     }

//     try {
//         const normalizedEmail = email.toLowerCase().trim();
//         const user = await getUserByEmail(normalizedEmail);

//         if (!user) {
//             return res.status(401).json({
//                 status: 'error',
//                 message: 'Credenciales inválidas'
//             })
//         }

//         const isPasswordValid = await isValidPassword(password, user.password);

//         if (!isPasswordValid) {
//             return res.status(401).json({
//                 status: 'error',
//                 message: 'Credenciales inválidas'
//             })
//         }

//         const tokenUser = {
//             id: user._id,
//             email: user.email,
//             role: user.role
//         }

//         const token = generateToken(tokenUser);
//         // res.json({ token });

//         res.cookie('currentUser', token, {
//             httpOnly: true,
//             maxAge: 3600000,
//             sameSite: 'lax',
//             secure: env.NODE_ENV === 'production'
//         })

//         return res.status(200).json({
//             status: 'success',
//             message: 'Inicio de sesión exitoso'
//         });

//     }
//     catch (error) {
//         return res.status(500).json({
//             status: 'error',
//             message: 'Error interno del servidor'
//         });
//     }
// }

export const loginResponse = async (req, res) => {
    const tokenUser = {
        id: req.user._id.toString(),
        email: req.user.email,
        role: req.user.role
    }

    const token = generateToken(tokenUser);

    res.cookie('currentUser', token, {
        httpOnly: true,
        maxAge: 3600000,
        sameSite: 'lax',
        secure: env.NODE_ENV === 'production'
    })

    return res.status(200).json({
        status: 'success',
        message: 'Login correcto',
        payload: tokenUser
    })
}

export const current = async (req, res) => {
    const { id, email, role } = req.user;

    return res.status(200).json({
        status: 'success',
        data: {
            id,
            email,
            role
        }
    });
}

export const logout = (req, res) => {
    res.clearCookie('currentUser', {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.NODE_ENV === 'production'
    });

    return res.status(200).json({
        status: 'success',
        message: 'Cierre de sesión exitoso'
    });
};