const amqp = require('amqplib');
const Message = require('../models/message.model.js');

const startSubscriber = async () => {
    try {
        const queueURL = "amqp://" + process.env.RABBITMQ_USERNAME + ":" + process.env.RABBITMQ_PASSWORD + "@" + process.env.RABBITMQ_URL;
        const connection = await amqp.connect(queueURL);
        const channel = await connection.createChannel();
        const queueName = process.env.MESSAGE_QUEUE_NAME;

        await channel.assertQueue(queueName, { durable: true });

        console.log(`[*] Waiting for messages in queue: ${queueName}`);

        channel.consume(queueName, async (msg) => {
            if (msg !== null) {
                try {
                    const messageData = JSON.parse(msg.content.toString());
                    console.log(`[x] Received message:`, messageData);

                    // [INSTRUCTION_B]
                    // Create a new Message document using the Mongoose model and save it to the database.
                    // [INSTRUCTION_E]
                    const newMessage = new Message(messageData);
                    await newMessage.save();

                    console.log(`[v] Message saved to MongoDB successfully.`);

                    // [INSTRUCTION_B]
                    // Acknowledge the message to tell RabbitMQ that it has been processed.
                    // This will safely remove the message from the queue.
                    // [INSTRUCTION_E]
                    channel.ack(msg);
                } catch (error) {
                    console.error('[!] Error processing message:', error.message);
                    // [INSTRUCTION_B]
                    // If an error occurs, we negatively acknowledge the message.
                    // The third argument 'true' tells RabbitMQ to re-queue the message for another attempt.
                    // [INSTRUCTION_E]
                    channel.nack(msg, false, true);
                }
            }
        });
    } catch (error) {
        console.error('Failed to start RabbitMQ subscriber:', error.message);
        process.exit(1);
    }
};

module.exports = startSubscriber;