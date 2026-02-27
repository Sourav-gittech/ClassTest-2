const express = require("express");

const UploadBlog = require("../utils/blogFileUpload");
const blogController = require("./../controllers/blogController");
const checkAuth = require("./../middleware/auth");

const route = express.Router();

route.get('/', blogController.getAllBlogs);
route.get('/:blogId', blogController.getSpecificBlog);

route.use(checkAuth);
route.post('/', UploadBlog.single("blog-img"), blogController.addBlog);
route.put('/:blogId', UploadBlog.single("blog-img"), blogController.updateBlog);
route.delete('/:blogId', blogController.deleteBlog);

module.exports = route;