import { getUserByEmail, createUser, getUsers } from '../dao/user.dao.js';


export const getUserByEmailRepository = async email => {
    return await getUserByEmail(email);
}

export const createUserRepository = async userData => {
    return await createUser(userData);
}

export const getUsersRepository = async () => {
    return await getUsers();
}