"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class DengueRecommendation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      DengueRecommendation.belongsTo(models.User, { foreignKey: "UserId" });
    }
  }
  DengueRecommendation.init(
    {
      riskScore: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Risk score required",
          },
          notNull: {
            msg: "Risk score required",
          },
          min: {
            args: [0],
            msg: "Risk score must be between 0 and 1",
          },
          max: {
            args: [1],
            msg: "Risk score must be between 0 and 1",
          },
        },
      },
      riskLevel: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Risk level required",
          },
          notNull: {
            msg: "Risk level required",
          },
          isIn: {
            args: [["low", "medium", "high"]],
            msg: "Risk level is either low, medium, or high",
          },
        },
      },
      UserId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "User Id required",
          },
          notNull: {
            msg: "User Id required",
          },
        },
      },
      actionType: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Action type required",
          },
          notEmpty: {
            msg: "Action type required",
          },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Description required",
          },
          notEmpty: {
            msg: "Description required",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "DengueRecommendation",
    },
  );
  return DengueRecommendation;
};
