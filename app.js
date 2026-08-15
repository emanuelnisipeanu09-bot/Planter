const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
require("dotenv").config();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static("public"));

// DB connection
const URI =
  process.env.MONGO_URI ||
  "mongodb+srv://emanuelnisipeanu3_db_user:hdRz6VA7PRwtEe3e@cluster0.8fpivoo.mongodb.net/?appName=Cluster0";
mongoose
  .connect(URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "jsfbauwfb",
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 60 * 60 * 1000 },
    store: MongoStore.create({ mongoUrl: URI }),
  }),
);

// View engine
app.set("view engine", "ejs");

// Routes
const indexRouter = require("./routes/index");
app.use("/", indexRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
