const express = require("express");

const Upload = require("../utils/userFileUpload");
const authController = require("./../controllers/authController");

const route = express.Router();

route.post('/register', Upload.single('profile-image'), authController.authRegister);
route.post('/login', authController.authLogin);

module.exports = route;