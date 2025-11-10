const session = require("express-session");
const MongoStore = require("connect-mongo");
// const { MONGO_URI, SESSION_SECRET } = require("../.env");
const MONGO_URI = process.env.DB_URL
const SESSION_SECRET = process.env.SESSION_SECRET

module.exports = session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URI }),
  cookie: { maxAge: 7 * 24 * 3600 * 1000, httpOnly: true, secure: false }
});
