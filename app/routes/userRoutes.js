const express = require("express");

const Upload = require("../utils/userFileUpload");
const userController = require("./../controllers/userController");
const checkAuth = require("./../middleware/auth");

const route = express.Router();

route.get('/', userController.allUserDetails);

route.use(checkAuth);
route.get('/me/', userController.fetchProfile);
route.patch('/me/update', Upload.single('profile-image'), userController.updateProfile);

module.exports = route;