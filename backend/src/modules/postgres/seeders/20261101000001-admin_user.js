'use strict';

const bcrypt = require('bcrypt');
const { randomUUID } = require('node:crypto');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@library.com';

module.exports = {
  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query(
      'SELECT id FROM "user_entity" WHERE email = :email',
      { replacements: { email: ADMIN_EMAIL } },
    );
    if (existing.length) return;

    const password = process.env.ADMIN_PASSWORD || 'admin123';
    await queryInterface.bulkInsert('user_entity', [
      {
        id: randomUUID(),
        email: ADMIN_EMAIL,
        password: await bcrypt.hash(password, 10),
        googleId: null,
        userType: 'ADMIN',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('user_entity', { email: ADMIN_EMAIL });
  },
};
