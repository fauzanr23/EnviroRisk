"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Climate extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Climate.belongsTo(models.Location, { foreignKey: "LocationId" });
    }
  }
  Climate.init(
    {
      LocationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Location is required",
          },
          notNull: {
            msg: "Location is required",
          },
        },
      },
      aqi: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "AQI is required",
          },
          notNull: {
            msg: "AQI is required",
          },
        },
      },
      timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Timestamp is required",
          },
          notNull: {
            msg: "Timestamp is required",
          },
        },
      },
      temperature: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Temperature is required",
          },
          notNull: {
            msg: "Temperature is required",
          },
        },
      },
      humidity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Humidity is required",
          },
          notNull: {
            msg: "Humidity is required",
          },
        },
      },
      heatIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Heat index is required",
          },
          notNull: {
            msg: "Heat index is required",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Climate",
       indexes: [
        {
          unique: true,
          fields: ["LocationId", "timestamp"],
          name: "unique_location_timestamp",
        },
      ],
    },
  );
  return Climate;
};
