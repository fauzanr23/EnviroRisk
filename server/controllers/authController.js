const { User } = require("../models/index");
const { comparePassword } = require("../helpers/bcrypt");
const { signToken } = require("../helpers/jwt");
const { OAuth2Client } = require("google-auth-library");

class AuthController {
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email) {
        throw { name: "BadRequest", message: "Email is required" };
      }
      if (!password) {
        throw { name: "BadRequest", message: "Password is required" };
      }

      const user = await User.findOne({
        where: {
          email,
        },
      });

      if (!user)
        throw { name: "Unauthorized", message: "Invalid Email/Password" };

      const checkPassword = comparePassword(password, user.password);

      if (!checkPassword)
        throw { name: "Unauthorized", message: "Invalid Email/Password" };

      const access_token = signToken({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        LocationId: user.LocationId
      });

      res.status(200).json({
        access_token: access_token,
      });
    } catch (error) {
      next(error);
    }
  }

  static async googleLogin(req, res, next) {
    try {
      const client = new OAuth2Client();

      const { access_token_google } = req.headers;

      if (!access_token_google) {
        throw { name: "BadRequest", message: "Invalid Token" };
      }

      const ticket = await client.verifyIdToken({
        idToken: access_token_google,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();

      if (!payload.email_verified) {
        throw { name: "BadRequest", message: "Email is not verified" };
      }

      const [user, created] = await User.findOrCreate({
        where: { email: payload.email },
        defaults: {
          firstName: payload.given_name,
          lastName: payload.family_name,
          password: Date.now().toString() + Math.random().toString(),
          role: "User",
          LocationId: 1,
        },
      });

      const access_token = signToken({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        LocationId: user.LocationId
      });
      res.status(201).json({ access_token, isFirstLogin: created });
    } catch (error) {
      next(error);
    }
  }

  static async register(req, res, next) {
    try {
      const { firstName, lastName, email, password, LocationId } = req.body;

      const data = await User.create({
        firstName: firstName,
        lastName: lastName,
        email: email,
        password: password,
        LocationId: LocationId,
      });

      res.status(201).json({
        id: data.id,
        firstName: firstName,
        lastName: lastName,
        email: data.email,
        role: data.role,
        LocationId: data.LocationId
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
