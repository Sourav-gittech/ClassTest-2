const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const blogSchema = new Schema({
    title: {
        type: String,
        require: true
    },
    content: {
        type: String,
        require: true
    },
    coverImage_url: {
        type: String,
        require: true
    },
    coverImage: {
        type: String,
        require: true
    },
    author: {
        type: String,
        require: true
    }
}, {
    versionKey: false
});

const blogModel = mongoose.model('blog', blogSchema);

module.exports = blogModel;