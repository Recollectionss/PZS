'use strict';

/**
 * The first userType migration created ENUM('job_seeker', 'employee', 'not_selected'),
 * but the application uses USER / ADMIN. Recreate the enum with the right values.
 */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
      await q(
        `ALTER TABLE "user_entity" ALTER COLUMN "userType" TYPE VARCHAR(255)`,
      );
      await q(`DROP TYPE IF EXISTS "enum_user_entity_userType"`);
      await q(
        `UPDATE "user_entity" SET "userType" = 'USER' WHERE "userType" NOT IN ('USER', 'ADMIN')`,
      );
      await q(
        `CREATE TYPE "enum_user_entity_userType" AS ENUM ('USER', 'ADMIN')`,
      );
      await q(
        `ALTER TABLE "user_entity" ALTER COLUMN "userType" TYPE "enum_user_entity_userType" USING "userType"::"enum_user_entity_userType"`,
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const q = (sql) => queryInterface.sequelize.query(sql, { transaction });
      await q(
        `ALTER TABLE "user_entity" ALTER COLUMN "userType" TYPE VARCHAR(255)`,
      );
      await q(`DROP TYPE IF EXISTS "enum_user_entity_userType"`);
      await q(`UPDATE "user_entity" SET "userType" = 'not_selected'`);
      await q(
        `CREATE TYPE "enum_user_entity_userType" AS ENUM ('job_seeker', 'employee', 'not_selected')`,
      );
      await q(
        `ALTER TABLE "user_entity" ALTER COLUMN "userType" TYPE "enum_user_entity_userType" USING "userType"::"enum_user_entity_userType"`,
      );
    });
  },
};
