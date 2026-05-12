"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Dengue extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Dengue.belongsTo(models.User, { foreignKey: "UserId" });
      Dengue.belongsTo(models.Location, { foreignKey: "LocationId" });
    }
  }
  Dengue.init(
    {
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Date required",
          },
          notNull: {
            msg: "Date required",
          },
        },
      },
      cases: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Number of cases required",
          },
          notNull: {
            msg: "Number of cases required",
          },
          min: {
            args: [0],
            msg: "Dengue case cannot be lower than 0",
          },
        },
      },
      LocationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Location required",
          },
          notNull: {
            msg: "Location required",
          },
        },
      },
      UserId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "User required",
          },
          notNull: {
            msg: "User required",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Dengue",
      indexes: [
        {
          unique: true,
          fields: ["UserId", "LocationId", "date"],
          name: "unique_user_location_date",
        },
      ],
    },
  );

  return Dengue;
};
