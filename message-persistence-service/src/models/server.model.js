const mongoose = require('mongoose');
const { Schema } = mongoose;

const serverSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    owner_id: {
        type: Schema.Types.ObjectId,
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    icon_url: {
        type: String,
        default: null
    },

    permissions: {
        type: Map,
        of: [String],
        default: {}
    }
}, { timestamps: true });

const Server = mongoose.model('Server', serverSchema);

module.exports = Server;