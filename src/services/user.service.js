import { createHash } from '../utils/password.utils.js';
import { getUserByEmailRepository, createUserRepository, getUsersRepository } from '../repositories/user.repository.js';

/**
 * @param {Object} userData
 */

export const register = async userData => {

    const { first_name, last_name, email, password } = userData;

    const normalizedEmail = email.toLowerCase().trim();

    const userExists = await getUserByEmailRepository(normalizedEmail);
    if (userExists) {
        return null;
    }

    const hashedPassword = await createHash(password);  

    const newUser = await createUserRepository({
        first_name,
        last_name,
        email: normalizedEmail,
        password: hashedPassword,
        role: 'user'
    })

    const userWithoutPassword = newUser.toObject();
    delete userWithoutPassword.password;

    return userWithoutPassword;
}

export const getUsers = async () => {
    return await getUsersRepository();
}

export const getUserByEmail = async email => {
    return await getUserByEmailRepository(email);
}