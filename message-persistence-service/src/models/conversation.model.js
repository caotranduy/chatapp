const mongoose = require('mongoose');
const { Schema } = mongoose;

//schema for collection storing conversation reference in 1-1 chat 
const conversationSchema = new Schema({
    participants: [{
        type: Schema.Types.ObjectId,
        required: true
    }],
    last_message_at: {
        type: Date
    }
}, { timestamps: true });

const Conversation = mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;