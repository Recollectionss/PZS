'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn(
      {
        tableName: 'user_entity',
      },
      'userType',
      {
        type: Sequelize.ENUM('job_seeker', 'employee', 'not_selected'),
        allowNull: false,
      },
    );
  },

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn(
      {
        tableName: 'user_entity',
      },
      'userType',
    );
  },
};
