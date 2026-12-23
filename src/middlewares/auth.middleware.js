import {verifyToken} from '../utils/jwt.utils.js';

export const authMiddleware = (req, res, next) => {
    console.log('req.cookies:', req.cookies);
    const token = req.cookies.currentUser;

    if (!token) {
        return res.status(401).json({
            status: 'error',
            message: 'No se proporcionó un token de autenticación'
        });
    }

    try {
        const decoded = verifyToken(token);
        req.user = decoded;
        next()
    }   
    catch (error) {
        return res.status(401).json({
            status: 'error',
            message: 'Token de autenticación inválido'
        });
    }
   
}