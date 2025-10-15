const mongoose = require('mongoose');
const { Schema } = mongoose;

const membershipSchema = new Schema({
    user_id: {
        type: Schema.Types.ObjectId,
        required: true
    },
    server_id: {
        type: Schema.Types.ObjectId,
        ref: 'Server',
        required: true
    },
    roles: {
        type: [String],
        default: ['member']
    },
    nickname: {
        type: String,
        trim: true
    }
}, { timestamps: true });

membershipSchema.index({ user_id: 1, server_id: 1 }, { unique: true });

const Membership = mongoose.model('Membership', membershipSchema);

module.exports = Membership;