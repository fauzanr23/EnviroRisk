const { DengueRecommendation, Dengue, User, Location } = require("../models");
const { generateDengueRec } = require("../services/recommendationsServices");
const { fetchIQAir } = require("../services/IQAirservices");
const { Op } = require("sequelize");
class RecommendationController {
  static async getDengueRecommendations(req, res, next) {
    try {
      //Tampilan semua rekomendasi user terkait dengue
      const userId = req.user.id;
      const { filter, sort, page = 1, limit = 10 } = req.query;
      const parsedPage = Number(page) || 1;
      const parsedLimit = Number(limit) || 10;
      let option = {
        offset: parsedLimit * (parsedPage - 1),
        limit: parsedLimit,
        where: { UserId: userId },
      };
      if (filter) {
        option.where.riskLevel = {
          [Op.iLike]: `%${filter}%`,
        };
      }
      if (sort) {
        let partSort = sort[0] === "-" ? "DESC" : "ASC";

        let sortBy = partSort === "DESC" ? sort.slice(1) : sort;

        option.order = [[sortBy, partSort]];
      }

      let { count, rows } = await DengueRecommendation.findAndCountAll(option);

      let data = {
        page: parsedPage,
        data: rows,
        totalData: count,
        totalPage: Math.ceil(count / parsedLimit),
        dataPerPage: parsedLimit,
      };

      res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  }
  static async getLatestRecommendations(req, res, next) {
    try {
      //ambil rekomendasi paling baru dari database
      const userId = req.user.id;
      const recommendation = await DengueRecommendation.findOne({
        order: [["createdAt", "DESC"]],
        where: { UserId: userId },
      });
      res.status(200).json(recommendation);
    } catch (error) {
      next(error);
    }
  }
  static async postRiskRec(req, res, next) {
    try {
      // request query ke AI dan simpen risk + recommendation di DB
      const userId = req.user.id;
      const user = await User.findByPk(userId);
      const locations = await Location.findByPk(user.LocationId);
      const climateData = await fetchIQAir(locations.city, locations.state);
      const dengueData = await Dengue.findAll({
        where: { UserId: userId },
        order: [["date", "DESC"]],
        limit: 7,
      });

      if (!dengueData.length) {
        throw { name: "BadRequest", message: "No dengue data found" };
      }

      const newestDate = new Date(dengueData[0].date);
      const recentDengueData = dengueData.filter((item) => {
        const currentDate = new Date(item.date);
        const dayDiff =
          (newestDate.getTime() - currentDate.getTime()) /
          (1000 * 60 * 60 * 24);

        return dayDiff <= 30;
      });

      // Calculate average of 7 newest dengue cases (rounded up)
      const averageCases = Math.ceil(
        recentDengueData.reduce((sum, data) => sum + data.cases, 0) /
          recentDengueData.length,
      );
      const recommendation = await generateDengueRec(
        recentDengueData,
        climateData,
        locations,
        averageCases,
        userId
      );
      const statusCode = recommendation?.cached ? 200 : 201;
      res.status(statusCode).json(recommendation);
    } catch (error) {
      next(error);
    }
  }
  static async deleteDengueRecommendation(req, res, next) {
    try {
      // delete rekomendasi terkait dengue berdasarkan id
      const { id } = req.params;
      const recommendation = await DengueRecommendation.findByPk(id);
      if (!recommendation) {
        throw { name: "NotFound", message: "Data not found" };
      }
      await recommendation.destroy();
      res.status(200).json({
        message: `Recommendation with id ${recommendation.id} has been deleted`,
      });
    } catch (error) {
      next(error);
    }
  }
}
module.exports = RecommendationController;
