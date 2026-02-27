const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cloudinary = require("cloudinary").v2;

const userModel = require('./../model/userModel');
const statusCode = require("./../utils/statusCode");
const checkValidate = require('./../utils/checkValidation');

class AuthController {

    async authRegister(req, res) {
        try {
            let image, image_url;
            const { name, email, password, bio } = req.body;

            if (!name || !email || !password || !bio) {
                return res.status(statusCode.SERVER_ERROR).json({
                    success: false,
                    message: "All fields are required"
                })
            }

            const { error, data } = checkValidate.validate({ name, email, password, bio });

            if (error) {
                if (req.file) {
                    await cloudinary.uploader.destroy(req.file.filename);
                }
                return res.status(statusCode.SERVER_ERROR).json({
                    success: false,
                    message: error?.details[0]?.message
                })
            }
            else {
                if (req.file) {
                    image = req.file.filename;
                    image_url = req.file.path;
                }

                const existUser = await userModel.findOne({ email });
                if (existUser) {
                    if (req.file) {
                        await cloudinary.uploader.destroy(req.file.filename);
                    }
                    return res.status(statusCode.SERVER_ERROR).json({
                        success: false,
                        message: "User already exist"
                    })
                }
                else {
                    const salt = await bcrypt.genSalt(10);
                    const hashPassword = bcrypt.hashSync(password, salt);

                    const userObj = new userModel({ name, email, password: hashPassword, bio, image, image_url });

                    const user = await userObj.save();

                    return res.status(statusCode.CREATED).json({
                        success: true,
                        message: 'User created successfully',
                        data: user
                    })
                }
            }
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

    async authLogin(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(statusCode.SERVER_ERROR).json({
                    success: false,
                    message: "All fields are required"
                })
            }

            const existUser = await userModel.findOne({ email });
            if (!existUser) {
                return res.status(statusCode.NOT_FOUND).json({
                    success: false,
                    message: "User not found"
                })
            }
            else {
                const checkPassword = await bcrypt.compare(password, existUser.password);
                if (!checkPassword) {
                    return res.status(statusCode.SERVER_ERROR).json({
                        success: false,
                        message: "Password does not match"
                    })
                }
                else {
                    const token = jwt.sign({
                        id: existUser._id,
                        name: existUser.name,
                        email: existUser.email,
                        bio: existUser.bio,
                        createdAt: existUser.createdAt
                    }, process.env.JWT_SECRET_KEY, { expiresIn: '24h' });

                    return res.status(statusCode.SUCCESS).json({
                        success: true,
                        message: 'Logged in successfully',
                        data: {
                            id: existUser._id,
                            name: existUser.name,
                            email: existUser.email,
                            bio: existUser.bio,
                            image_url: existUser.image_url,
                            image: existUser.image,
                            createdAt: existUser.createdAt
                        },
                        token
                    })
                }
            }
        }
        catch (err) {
            return res.status(statusCode.SERVER_ERROR).json({
                success: false,
                error: err.message
            })
        }
    }
}

module.exports = new AuthController();