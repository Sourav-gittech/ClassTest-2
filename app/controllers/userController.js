const bcrypt = require("bcryptjs");
const cloudinary = require("cloudinary").v2;

const userModel = require('./../model/userModel');
const statusCode = require("./../utils/statusCode");

class UserController {

    async allUserDetails(req, res) {
        try {
            const users = await userModel.find();

            return res.status(statusCode.SUCCESS).json({
                success: true,
                message: "All available user list",
                count: users.length,
                data: users
            })
        }
        catch (err) {
            return res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }

    async fetchProfile(req, res) {
        try {
            const userId = req.user.id;

            const useretails = await userModel.findById(userId);
            return res.status(statusCode.SUCCESS).json({
                success: true,
                message: 'Fetched profile',
                data: {
                    name: useretails.name,
                    email: useretails.email,
                    about: useretails.bio,
                    profile_img: useretails.image_url,
                    createdAt: useretails.createdAt
                }
            })
        }
        catch (err) {
            return res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }

    async updateProfile(req, res) {
        try {
            // console.log('details',req.user);

            let image, image_url, updated_profile;
            const password = req.body.password;
            const userId = req.user.id;

            const existingDetails = await userModel.findById(userId);
            if (!existingDetails) {
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "User not found"
                })
            }
            else {
                updated_profile = { ...req.body, email: existingDetails.email };

                if (password) {
                    const salt = await bcrypt.genSalt(10);
                    const hashPassword = bcrypt.hashSync(password, salt);

                    updated_profile = { ...updated_profile, password: hashPassword };
                }

                if (req.file) {
                    await cloudinary.uploader.destroy(existingDetails.image);

                    image = req.file.filename;
                    image_url = req.file.path;

                    updated_profile = { ...updated_profile, image, image_url };
                }

                const user = await userModel.findByIdAndUpdate(userId, updated_profile, { new: true });

                return res.status(statusCode.SUCCESS).json({
                    success: true,
                    message: "Data updated successfully"
                })
            }
        }
        catch (err) {
            if (req.file) {
                await cloudinary.uploader.destroy(existingDetails.image);
            }
            return res.status(statusCode.SERVER_ERROR).json({
                success: false,
                message: err.message
            })
        }
    }
}

module.exports = new UserController();