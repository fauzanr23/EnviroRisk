"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class AqiRecommendation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AqiRecommendation.belongsTo(models.Location, {
        foreignKey: "LocationId",
      });
    }
  }
  AqiRecommendation.init(
    {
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
            args: [["No Risk", "Moderate", "Unhealthy for Sensitive Groups", "Unhealthy", "Very Unhealthy", "Hazardous"]],
            msg: "Risk level is either No Risk, Moderate, Unhealthy for Sensitive Groups, Unhealthy, Very Unhealthy, Hazardous",
          },
        },
      },
      LocationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Location Id required",
          },
          notNull: {
            msg: "Location Id required",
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
      modelName: "AqiRecommendation",
    },
  );
  return AqiRecommendation;
};
