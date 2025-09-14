'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Get all users to create default schedules for each
      const users = await queryInterface.sequelize.query(
        'SELECT id FROM Users',
        { type: Sequelize.QueryTypes.SELECT }
      );

      // Get default email template IDs for reminders
      const reminderTemplate = await queryInterface.sequelize.query(
        'SELECT id FROM EmailTemplates WHERE type = \'reminder\' AND isDefault = true LIMIT 1',
        { type: Sequelize.QueryTypes.SELECT }
      );

      const reminderTemplateId = reminderTemplate.length > 0 ? reminderTemplate[0].id : 1;

      const defaultSchedules = [];

      for (const user of users) {
        // Standard reminder schedule
        defaultSchedules.push({
          userId: user.id,
          name: 'Standard Reminder Schedule',
          isDefault: true,
          isActive: true,
          beforeDueReminders: [
            { daysOffset: -7, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: -3, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: -1, emailTemplateId: reminderTemplateId, enabled: true }
          ],
          onDueReminder: true,
          afterDueReminders: [
            { daysOffset: 7, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 14, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 30, emailTemplateId: reminderTemplateId, enabled: true }
          ],
          escalationEnabled: true,
          escalationEmail: 'manager@company.com',
          escalationAfterDays: 30,
          applyToAllCustomers: true,
          excludedCustomerIds: [],
          minimumAmount: 50.00,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        // Aggressive reminder schedule
        defaultSchedules.push({
          userId: user.id,
          name: 'Aggressive Reminder Schedule',
          isDefault: false,
          isActive: true,
          beforeDueReminders: [
            { daysOffset: -14, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: -7, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: -3, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: -1, emailTemplateId: reminderTemplateId, enabled: true }
          ],
          onDueReminder: true,
          afterDueReminders: [
            { daysOffset: 3, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 7, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 14, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 21, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 30, emailTemplateId: reminderTemplateId, enabled: true }
          ],
          escalationEnabled: true,
          escalationEmail: 'collections@company.com',
          escalationAfterDays: 21,
          applyToAllCustomers: false,
          excludedCustomerIds: [],
          minimumAmount: 100.00,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        // Gentle reminder schedule
        defaultSchedules.push({
          userId: user.id,
          name: 'Gentle Reminder Schedule',
          isDefault: false,
          isActive: true,
          beforeDueReminders: [
            { daysOffset: -3, emailTemplateId: reminderTemplateId, enabled: true }
          ],
          onDueReminder: true,
          afterDueReminders: [
            { daysOffset: 7, emailTemplateId: reminderTemplateId, enabled: true },
            { daysOffset: 21, emailTemplateId: reminderTemplateId, enabled: true }
          ],
          escalationEnabled: false,
          escalationEmail: null,
          escalationAfterDays: 45,
          applyToAllCustomers: true,
          excludedCustomerIds: [],
          minimumAmount: 25.00,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }

      // Insert all default schedules
      await queryInterface.bulkInsert('ReminderSchedules', defaultSchedules);

      console.log('✅ Default reminder schedules created successfully');
    } catch (error) {
      console.error('❌ Error creating default reminder schedules:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('ReminderSchedules', null, {});
  }
};
