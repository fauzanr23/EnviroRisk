'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Climates', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      LocationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Locations",
          key: "id"
        },
        onDelete: "cascade",
        onUpdate: "cascade"
      },
      timestamp: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      aqi: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      temperature: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      humidity: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      heatIndex: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
        await queryInterface.addConstraint("Climates", {
      fields: ["LocationId", "timestamp"],
      type: "unique",
      name: "unique_location_timestamp",
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Climates');
  }
};