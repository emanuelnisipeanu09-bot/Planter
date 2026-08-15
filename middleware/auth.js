module.exports.isAuthenticated = (req, res, next) => {
  const username =
    req.session && req.session.userData ? req.session.userData.username : null;
  if (username) return next();
  return res.redirect("/login");
};
