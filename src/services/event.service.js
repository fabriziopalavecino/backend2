import { getEventsRepository, createEventRepository } from '../repositories/event.repository.js';

export const getEvents = async () => {
    return await getEventsRepository();
}

export const createEvent = async eventData => {
    if (!eventData.date || !eventData.date.trim()) {
        const error = new Error('La fecha del evento es obligatoria');
        error.statusCode = 400;
        throw error;
    }

    return await createEventRepository(eventData);
}

