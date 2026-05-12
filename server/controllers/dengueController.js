const { Dengue, User } = require("../models");

class DengueController {
  static async getDengue(req, res, next) {
    try {
      //ambil data dengue per orang
      const userId = req.user.id;
      const { sort, page = 1, limit = 10 } = req.query;
      let option = {
        offset: limit * (page - 1),
        limit,
        where: { UserId: userId },
      };

      if (sort) {
        let partSort = sort[0] === "-" ? "DESC" : "ASC";

        let sortBy = partSort === "DESC" ? sort.slice(1) : sort;

        option.order = [[sortBy, partSort]];
      }

      let { count, rows } = await Dengue.findAndCountAll(option);

      let data = {
        page: +page,
        data: rows,
        totalData: count,
        totalPage: Math.ceil(count / limit),
        dataPerPage: +limit,
      };

      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }
  static async postDengue(req, res, next) {
    try {
      //buat data dengue baru per orang
      const userId = req.user.id;
      const user = await User.findByPk(userId);
      const { date, cases } = req.body;
      const dengue = await Dengue.create({
        date,
        cases,
        LocationId: user.LocationId,
        UserId: userId,
      });
      res.status(201).json(dengue);
    } catch (error) {
      next(error);
    }
  }
  static async putDengue(req, res, next) {
    try {
      //update data dengue per orang
      const { id } = req.params;
      const { date, cases } = req.body;
      const dengue = await Dengue.findByPk(id);

      if (!dengue) {
        throw { name: "NotFound", message: "Data not found" };
      }

      await dengue.update({
        date,
        cases,
      });
      res.status(200).json(dengue);
    } catch (error) {
      next(error);
    }
  }
  static async deleteDengue(req, res, next) {
    try {
      //delete data dengue per orang
      const { id } = req.params;
      const dengue = await Dengue.findByPk(id);

      if (!dengue) {
        throw { name: "NotFound", message: "Data not found" };
      }
      await dengue.destroy();
      res.status(200).json({
        message: `Dengue data for date ${dengue.date} has been deleted`,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DengueController;
