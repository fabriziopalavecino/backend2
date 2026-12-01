import { getEvents, createEvent } from '../dao/event.dao.js';

export const getEventsRepository = async () => {
    return await getEvents();
}

export const createEventRepository = async eventData => {
    return await createEvent(eventData);
}
