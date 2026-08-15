const bcrypt = require("bcryptjs");
const User = require("../model/User");

exports.getRegister = (req, res) => {
  res.render("register");
};

exports.postRegister = async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ username, password: hashedPassword });
  res.redirect("/login");
};

exports.getLogin = (req, res) => {
  res.render("login");
};

exports.postLogin = async (req, res) => {
  const { username, password } = req.body;
  const userFound = await User.findOne({ username });
  if (userFound && (await bcrypt.compare(password, userFound.password))) {
    req.session.userData = { username: userFound.username };
    return res.redirect("/analyze");
  }
  return res.send("Invalid credentials");
};

exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect("/");
};
