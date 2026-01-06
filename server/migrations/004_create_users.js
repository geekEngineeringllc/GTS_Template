exports.up = function(knex) {
  return knex.schema.createTable('users', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().nullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.string('email', 255).notNullable();
    table.string('phone', 50);
    table.string('password_hash', 255).notNullable();
    table.string('first_name', 100);
    table.string('last_name', 100);
    table.enum('status', ['active', 'inactive', 'suspended']).defaultTo('active');
    table.string('refresh_token_hash', 255);
    table.timestamp('last_login_at');
    table.timestamps(true, true);

    table.unique(['email', 'tenant_id']);
    table.index('tenant_id');
    table.index('email');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('users');
};
