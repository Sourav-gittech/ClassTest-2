const cloudinary = require('cloudinary').v2;

const blogModel = require("./../model/blogModel");
const statusCode = require("./../utils/statusCode");

class BlogController {

    async addBlog(req, res) {
        try {
            const { title, content } = req.body;
            const author = req.user.id;
            let coverImage_url, coverImage;

            if (!title || !content || !req.file) {
                if (req.file) {
                    await cloudinary.uploader.destroy(req.file.filename);
                }
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "All fields are required"
                })
            }

            if (req.file) {
                coverImage_url = req.file.path;
                coverImage = req.file.filename;
            }

            const blogObj = new blogModel({ title, content, coverImage_url, coverImage, author });

            const blog = await blogObj.save();

            return res.status(statusCode.SUCCESS).json({
                success: true,
                message: "Blog created successfully",
                data: blog
            })
        }
        catch (err) {
            if (req.file) {
                await cloudinary.uploader.destroy(req.file.filename);
            }
            return res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }

    async getAllBlogs(req, res) {
        try {
            const blogs = await blogModel.find();

            return res.status(statusCode.SUCCESS).json({
                success: true,
                message: "All available posts",
                count: blogs.length,
                data: blogs
            })
        }
        catch (err) {
            return res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }

    async getSpecificBlog(req, res) {
        try {
            const blogId = req.params.blogId;

            const specificBlog = await blogModel.findById(blogId);

            if (!specificBlog) {
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "No post available"
                })
            }

            return res.status(statusCode.SUCCESS).json({
                success: true,
                message: "Specific blog details",
                data: specificBlog
            })
        }
        catch (err) {
            res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }

    async updateBlog(req, res) {
        try {
            const author = req.user.id;
            const blogId = req.params.blogId;

            let coverImage_url, coverImage, updatedBlog;

            const existingBlogDetails = await blogModel.findById(blogId);

            if (!existingBlogDetails) {
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "No post available"
                })
            }
            else if (existingBlogDetails.author != author) {
                if (req.file) {
                    await cloudinary.uploader.destroy(req.file.filename);
                }
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "Post not found"
                })
            }
            else {
                updatedBlog = req.body;

                if (req.file) {
                    await cloudinary.uploader.destroy(existingBlogDetails.coverImage);

                    coverImage_url = req.file.path;
                    coverImage = req.file.filename;

                    updatedBlog = { ...updatedBlog, coverImage_url, coverImage };
                }

                const blogUpdated = await blogModel.findByIdAndUpdate(blogId, updatedBlog, { new: true });

                return res.status(statusCode.SUCCESS).json({
                    success: true,
                    message: "Post updated successfully"
                })
            }
        }
        catch (err) {
            if (req.file) {
                await cloudinary.uploader.destroy(req.file.filename);
            }
            res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }

    async deleteBlog(req, res) {
        try {
            const blogId = req.params.blogId;
            const author = req.user.id;

            const blog = await blogModel.findById(blogId);
            if (!blog) {
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "No post available"
                })
            }
            else if (author != blog.author) {
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "Post not available"
                })
            }
            else {
                if (blog.coverImage) {
                    await cloudinary.uploader.destroy(blog.coverImage);
                }
                await blogModel.findByIdAndDelete(blogId);
                return res.status(statusCode.SUCCESS).json({
                    success: true,
                    message: "Post deleted successfully"
                })
            }
        }
        catch (err) {
            res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }
}

module.exports = new BlogController();