import { Event } from '../models/event.js';

export const getEvents = async () => {
    return await Event.find();
}

export const createEvent = async eventData => {
    return await Event.create(eventData);
}
