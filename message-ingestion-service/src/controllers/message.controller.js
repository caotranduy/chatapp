// src/controllers/message.controller.js

const { createMessageSchema } = require('../validation/message.schema');
const { sendMessage } = require('../services/rabbitmq.service');
const { v7: uuidv7 } = require('uuid');

// Define the queue name as a constant
const MESSAGE_QUEUE_NAME = 'messages_queue';

/**
 * Handles the creation of a new message.
 */
const createMessage = async (req, res) => {
    try {
        // 1. VALIDATE: Validate the request body against the Zod schema
        const validatedBody = createMessageSchema.parse(req.body);

        // 2. AUTHORIZE: Get the authorId from the authenticated user.
        // [INSTRUCTION_B]
        // In a real application, an authentication middleware would run before this controller.
        // It would verify the JWT and attach the user's info to the request object (e.g., req.user).
        // For now, we will use a placeholder value.
        // IMPORTANT: Replace this with your actual authentication logic.
        // [INSTRUCTION_E]
        const authorId = "placeholder-user-uuidv7"; // Example: req.user.id from middleware

        // 3. ENRICH: Create the full message payload
        const fullMessagePayload = {
            messageId: uuidv7(), // Generate a new UUIDv7 for the message
            authorId: authorId,
            threadId: validatedBody.threadId,
            threadType: validatedBody.threadType,
            content: validatedBody.content,
            timestamp: new Date().toISOString(), // Use server's timestamp
        };

        // 4. DISPATCH: Send the message to the RabbitMQ queue
        await sendMessage(MESSAGE_QUEUE_NAME, fullMessagePayload);

        // 5. RESPOND: Send a 202 Accepted response to the client.
        // This status code indicates that the request has been accepted for processing,
        // but the processing has not been completed. This is perfect for async systems.
        res.status(202).json({ message: 'Message accepted for processing.' });

    } catch (error) {
        // Handle validation errors from Zod
        if (error.name === 'ZodError') {
            return res.status(400).json({
                message: 'Invalid request body',
                errors: error.flatten().fieldErrors,
            });
        }

        // Handle errors from the RabbitMQ service (e.g., connection lost)
        if (error.message.includes("Service is temporarily unavailable")) {
            return res.status(503).json({ message: error.message });
        }

        // Handle other unexpected errors
        console.error('Error in createMessage controller:', error);
        res.status(500).json({ message: 'An internal server error occurred.' });
    }
};

module.exports = {
    createMessage,
};