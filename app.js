require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const DbConnection = require("./app/config/dbConfig");
const authRoute = require("./app/routes/authRoutes");
const userRoute = require("./app/routes/userRoutes");
const blogRoute = require("./app/routes/blogRoute");

const port = 4000;
const app = express();
DbConnection();

app.use(express.json());

app.use(cors());
app.use(helmet());

app.use('/user/auth', authRoute);
app.use('/api/user', userRoute);
app.use('/api/posts', blogRoute);

app.listen(port, () => {
    console.log('Server is running on port', port);
});