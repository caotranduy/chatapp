const { z } = require('zod');

const createMessageSchema = z.object({

    thread_id: z.string({
        required_error: 'threadId is required',
    }).min(1, 'threadId cannot be empty'), // We expect a UUIDv7 string here.

    thread_type: z.enum(['channel', 'conversation'], {
        required_error: 'threadType is required',
        invalid_type_error: "threadType must be either 'channel' or 'conversation'",
    }),

    content: z.string({
        required_error: 'content is required',
    }).min(1, 'Message content cannot be empty.')
        .max(2000, 'Message content cannot exceed 2000 characters.'), // A reasonable limit
});

module.exports = {
    createMessageSchema,
};