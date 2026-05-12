const { User, Location } = require("../models");

class UserController {
  static async getProfile(req, res, next) {
    try {
      //ambil data profil per orang (profile, latest recommendation, 5 dengue data)
      const id = req.user.id;
      const user = await User.findOne({
        where: {id: id},
        include: Location
      });
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
  static async putProfile(req, res, next) {
    try {
      //update data profil per orang
      const id = req.user.id;
      const { firstName, lastName, email, password } = req.body;
      const user = await User.findByPk(id);
      if (!user) {
        throw { name: "NotFound", message: "User not Found" };
      }
      const payload = {
        firstName,
        lastName,
        email,
      };

      if (password && password.trim()) {
        payload.password = password;
      }

      await user.update(payload);
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
  static async patchLocation(req, res, next) {
    try {
      //ambil data profil per orang
      const id = req.user.id;
      const user = await User.findByPk(id);
      if (!user) {
        throw { name: "NotFound", message: "User not Found" };
      }
      const { LocationId } = req.body;
      await user.update({
        LocationId
      });
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
