const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    thread_id: {
        //either a channel ()
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
    },
    thread_type: {
        type: String,
        required: true,
        enum: ['channel', 'conversation'],
    },
    author_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    content: {
        type: String,
        required: true,
        trim: true,
    },
}, { timestamps: true });

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;