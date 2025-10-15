const mongoose = require('mongoose');
const { Schema } = mongoose;

const channelSchema = new Schema({
    server_id: {
        type: Schema.Types.ObjectId,
        ref: 'Server',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    topic: {
        type: String,
        trim: true
    },
    type: {
        type: String,
        required: true,
        enum: ['text', 'voice'],
        default: 'text'
    }
}, { timestamps: true });

const Channel = mongoose.model('Channel', channelSchema);

module.exports = Channel;