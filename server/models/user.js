"use strict";
const { Model } = require("sequelize");
const { hashPassword } = require("../helpers/bcrypt");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      User.belongsTo(models.Location, { foreignKey: "LocationId" });
      User.hasMany(models.Dengue, { foreignKey: "UserId" });
      User.hasMany(models.DengueRecommendation, { foreignKey: "UserId" });
    }
  }
  User.init(
    {
      firstName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "First name required",
          },
          notNull: {
            msg: "First name required",
          },
        },
      },
      lastName: { type: DataTypes.STRING, allowNull: true },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          args: true,
          msg: "Email has already been registered"
        },
        validate: {
          notEmpty: {
            msg: "Email required",
          },
          notNull: {
            msg: "Email required",
          },
          isEmail: {
            msg: "Invalid email format",
          },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Password required",
          },
          notNull: {
            msg: "Password required",
          },
          len: {
            args: 5,
            msg: "Minimum length for password is 5"
          }
        },
      },
      role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "User",
        validate: {
          notEmpty: {
            msg: "Role required",
          },
          notNull: {
            msg: "Role required",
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
    },
    {
      sequelize,
      modelName: "User",
    },
  );
  User.beforeCreate((user) => {
    user.password = hashPassword(user.password);
  });
  User.beforeUpdate((user) => {
    if (user.changed("password")) {
      user.password = hashPassword(user.password);
    }
  });
  return User;
};
