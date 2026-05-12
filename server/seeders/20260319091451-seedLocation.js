'use strict';

const locations = require('../data/location.json');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const now = new Date();
    const data = locations.map((location) => ({
      city: location.city,
      state: location.state,
      createdAt: now,
      updatedAt: now
    }));

    await queryInterface.bulkInsert('Locations', data, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Locations', null, {});
  }
};
