import { getEvents as getEventsService, createEvent as createEventService } from '../services/event.service.js';

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */

export const getEvents = async (req, res) => {
    try {
        const events = await getEventsService();

        return res.status(200).json({ data: events });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            status: "error",
            message: "Error interno del servidor"
        });
    }


}


export const createEvent = async (req, res, next) => {
    try {
        const newEvent = await createEventService(req.body);

        return res.status(201).json({
            data: newEvent
        });

    } catch (error) {
        next(error);
    }
}

