const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema({
    name: {
        type: String,
        require: true
    },
    email: {
        type: String,
        require: true
    },
    password: {
        type: String,
        require: true
    },
    image_url: {
        type: String,
        require: true
    },
    image: {
        type: String,
        require: true
    },
    bio: {
        type: String,
        require: true
    }
}, {
    timestamps: true,
    versionKey: false,
});

const userModel = mongoose.model('user', userSchema);

module.exports = userModel;