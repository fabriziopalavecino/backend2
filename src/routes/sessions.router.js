import { Router } from 'express';
import passport from '../config/passport.config.js';
import { registerResponse, loginResponse, current, logout } from '../controllers/session.controller.js';


const router = Router();

router.post('/register', (req, res, next) => {
    passport.authenticate('register', { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (!user) {
            return res.status(info?.status || 401).json({
                status: 'error',
                message: info?.message || 'No se pudo registrar el usuario'
            });
        }

        req.user = user;
        next();
    })(req, res, next);
}, registerResponse);

router.post('/login', (req, res, next) => {
    passport.authenticate('login', { session: false }, (err, user, info) => {
        if (err) return next(err);

        if (!user) {
            return res.status(info?.status || 401).json({
                status: 'error',
                message: info?.message || 'Credenciales inválidas'
            });
        }

        req.user = user;
        next();
    })(req, res, next);
}, loginResponse);

router.get('/current', passport.authenticate('current', { session: false }), current);

router.post('/logout', logout);

export default router;