import { getUsers as getUsersService } from '../services/user.service.js';

export const getUsers = async (req, res, next) => {
    try {
        const users = await getUsersService();

        return res.status(200).json({
            data: users
        });
    } catch (error) {
        next(error);
    }
};  