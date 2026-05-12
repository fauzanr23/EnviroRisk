'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Location extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Location.hasMany(models.Climate, {foreignKey: "LocationId"})
      Location.hasMany(models.Dengue, {foreignKey: "LocationId"})
      Location.hasMany(models.AqiRecommendation, {foreignKey: "LocationId"})
      Location.hasMany(models.User, {foreignKey: "LocationId"})
    }
  }
  Location.init({
    city: {type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "City required"
        },
        notNull: {
          msg: "City required"
        }
      }
    },
    state: {type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "State required"
        },
        notNull: {
          msg: "State required"
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Location',
    indexes: [
        {
          unique: true,
          fields: ["city", "state"],
          name: "unique_city_state",
        },
      ],
  });
  return Location;
};