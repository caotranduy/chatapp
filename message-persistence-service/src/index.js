// [INSTRUCTION_B]
// This should be the very first line to ensure all environment variables are loaded before any other code runs.
// [INSTRUCTION_E]
require('dotenv').config();

const connectDB = require('./config/db');
const startSubscriber = require('./services/subscriber');

const main = async () => {
    console.log('Starting Message Persistence Service...');

    // [INSTRUCTION_B]
    // First, connect to the database.
    // [INSTRUCTION_E]
    await connectDB();

    // [INSTRUCTION_B]
    // After a successful DB connection, start listening for messages from the queue.
    // [INSTRUCTION_E]
    await startSubscriber();
};

main();