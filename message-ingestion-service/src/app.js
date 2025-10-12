require('dotenv').config();

const express = require('express');
const { connect } = require('./services/rabbitmq.service');
const messageRoutes = require('./routes/message.routes');

const app = express();
app.use(express.json());


app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP' });
});

app.use('/api/', messageRoutes);

const PORT = process.env.PORT || 3001;

const startServer = async () => {
    try {
        await connect();
        app.listen(PORT, () => {
            console.log(`Message Ingestion Service is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start the server", error);
        process.exit(1);
    }
}
startServer();