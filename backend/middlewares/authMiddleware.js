const jwt = require("jsonwebtoken");
const userSchema = require("../models/UserSchema");

// Verifies the JWT from the httpOnly "token" cookie and loads the user from the database.
// The user's role is always read from the database, never from the request body.
const authMiddleware = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).send({ success: false, message: "Please log in first" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_KEY);
  } catch {
    return res
      .status(401)
      .send({ success: false, message: "Your session has expired, please log in again" });
  }

  const user = await userSchema.findById(decoded.id).select("+passwordChangedAt");
  if (!user) {
    return res.status(401).send({ success: false, message: "Account not found" });
  }

  // Tokens issued before the last password change are no longer valid.
  if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
    return res
      .status(401)
      .send({ success: false, message: "Password was changed, please log in again" });
  }

  req.user = user;
  next();
};

// Allows the request only for the given user types, e.g. allowRoles("Admin").
const allowRoles =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.type)) {
      return res
        .status(403)
        .send({ success: false, message: "You are not allowed to perform this action" });
    }
    next();
  };

// Owners can manage properties only after an admin has granted their account.
const requireGrantedOwner = (req, res, next) => {
  if (req.user?.type !== "Owner" || req.user.granted !== "granted") {
    return res.status(403).send({
      success: false,
      message: "Your owner account is waiting for admin approval",
    });
  }
  next();
};

module.exports = {
  authMiddleware,
  allowRoles,
  requireGrantedOwner,
};
