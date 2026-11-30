import { Sequelize } from 'sequelize-typescript';

export const postgresTestConnection = async (sequelize: Sequelize) => {
  try {
    await sequelize.authenticate();
    console.log('✓ Connection to PostgreSQL successful');
    console.log('Registered models:', Object.keys(sequelize.models));
  } catch (error) {
    console.error('✗ Error connecting to PostgreSQL:');
    console.error('Error type:', error.name);
    console.error('Message:', error.message);

    if (error.original) {
      console.error('Original error:', {
        code: error.original.code,
        detail: error.original.detail,
      });
    }
  }
};
