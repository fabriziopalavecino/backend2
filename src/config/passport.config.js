import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy } from 'passport-jwt';
import { UserModel } from '../models/user.js';
import { env } from './config.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import { getUserByEmail } from '../dao/user.dao.js';

passport.use(
    'register', new LocalStrategy(
        {
            usernameField: 'email',
            passReqToCallback: true,
            passwordField: 'password',
        },
        async (req, email, password, done) => {
            try {
                const { first_name, last_name } = req.body;

                if (
                    typeof first_name !== 'string' ||
                    typeof last_name !== 'string' ||
                    typeof email !== 'string' ||
                    typeof password !== 'string' ||
                    !first_name.trim() ||
                    !last_name.trim() ||
                    !email.trim() ||
                    !password
                ) {
                    return done(null, false, {
                        message: 'Todos los campos son obligatorios',
                        status: 400,
                    });
                }

                if (password.length < 8) {
                    return done(null, false, {
                        message: 'La contraseña debe tener al menos 8 caracteres',
                        status: 400,
                    });
                }

                const normalizedEmail = email.toLowerCase().trim();

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                    return done(null, false, {
                        message: 'El formato del email no es válido',
                        status: 400,
                    });
                }

                const existingUser = await getUserByEmail(normalizedEmail);

                if (existingUser) {
                    return done(null, false, { message: 'El usuario ya existe', status: 409 });
                }

                const hashedPassword = await createHash(password);

                const newUser = new UserModel({
                    first_name: first_name.trim(),
                    last_name: last_name.trim(),
                    email: normalizedEmail,
                    password: hashedPassword,
                });

                await newUser.save();

                return done(null, newUser);
            }
            catch (error) {
                if (error.code === 11000) {
                    return done(null, false, {
                        message: 'El usuario ya existe',
                        status: 409,
                    });
                }
                return done(error);
            }
        }

    )
)

passport.use(
    'login', new LocalStrategy(
        {
            usernameField: 'email',
        },

        async (email, password, done) => {
            try {
                const normalizedEmail = email.toLowerCase().trim();
                const user = await getUserByEmail(normalizedEmail);

                if (!user) {
                    return done(null, false, { message: 'Credenciales inválidas', status: 401 });
                }

                const isPasswordValid = await isValidPassword(password, user.password);

                if (!isPasswordValid) {
                    return done(null, false, { message: 'Credenciales inválidas', status: 401 });
                }
                return done(null, user);

            } catch (error) {
                return done(error);
            }
        }
    )
)

const cookieExtractor = (req) => {
    return req?.cookies?.currentUser || null;
};

passport.use(
    'current',
    new JwtStrategy(
        {
            jwtFromRequest: cookieExtractor,
            secretOrKey: env.JWT_SECRET,
        },
        async (payload, done) => {
            try {
                const user = await UserModel.findById(payload.id).select('-password');

                if (!user) {
                    return done(null, false);
                }

                return done(null, {
                    id: user._id.toString(),
                    email: user.email,
                    role: user.role,
                });
            } catch (error) {
                return done(error, false);
            }
        }
    )
);


export default passport;


