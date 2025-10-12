// src/services/rabbitmq.service.js

const amqp = require('amqplib');

let connection = null;
let channel = null;
let isConnecting = false; // Flag to prevent multiple reconnection attempts
const RECONNECT_DELAY_MS = 5000; // Reconnect after 5 seconds

/**
 * Handles the disconnection event and schedules a reconnection attempt.
 */
const handleDisconnect = () => {
    // Clear the existing connection and channel
    channel = null;
    connection = null;
    console.warn(`RabbitMQ connection lost. Retrying in ${RECONNECT_DELAY_MS / 1000} seconds...`);

    // Use setTimeout to attempt reconnection after a delay
    setTimeout(connect, RECONNECT_DELAY_MS);
};

/**
 * Connects to the RabbitMQ server. This function will be called initially
 * and then recursively by the disconnect handler upon connection loss.
 */
const connect = async () => {
    // Prevent multiple concurrent connection attempts
    if (isConnecting) {
        return;
    }
    isConnecting = true;

    try {
        const amqpUrl = "amqp://" + process.env.RABBITMQ_USERNAME + ":" + process.env.RABBITMQ_PASSWORD + "@" + process.env.RABBITMQ_URL;
        if (!amqpUrl) {
            throw new Error("RABBITMQ_URL environment variable not set.");
        }

        connection = await amqp.connect(amqpUrl);
        isConnecting = false; // Connection successful, reset the flag
        console.log('✅ Successfully connected to RabbitMQ');
        connection.on('close', () => handleDisconnect());
        connection.on('error', (err) => {
            console.error('RabbitMQ connection error', err.message);
            // The 'close' event will usually follow an 'error' event.
        });

        channel = await connection.createChannel();
        console.log('RabbitMQ channel created');

    } catch (error) {
        console.error('Failed to connect to RabbitMQ:', error.message);
        isConnecting = false;
        // If connection fails, trigger the same disconnect logic to retry
        handleDisconnect();
    }
};

/**
 * Sends a message to a specified queue.
 * @param {string} queueName - The name of the queue.
 * @param {object} message - The message payload (must be a JSON object).
 */
const sendMessage = async (queueName, message) => {
    if (!channel) {
        console.error("RabbitMQ channel is not available. Message not sent.");
        throw new Error("Service is temporarily unavailable. Please try again later.");
    }

    try {
        await channel.assertQueue(queueName, { durable: true });
        channel.sendToQueue(
            queueName,
            Buffer.from(JSON.stringify(message)),
            { persistent: true }
        );
    } catch (error) {
        console.error(`Error sending message to queue ${queueName}`, error);
        // This could happen if the channel closes mid-operation.
        throw error;
    }
};

module.exports = {
    connect,
    sendMessage
};