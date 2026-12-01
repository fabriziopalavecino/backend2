import { UserModel } from '../models/user.js';

export const getUserByEmail = async email => {
    return await UserModel.findOne({ email })
}

export const createUser = async userData => {
    return await UserModel.create(userData)
}

export const getUsers = async () => {
    return await UserModel.find().select('-password');
}