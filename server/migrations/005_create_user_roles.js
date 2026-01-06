exports.up = function(knex) {
  return knex.schema.createTable('user_roles', table => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('role_id').unsigned().notNullable().references('id').inTable('roles').onDelete('CASCADE');
    table.integer('tenant_id').unsigned().nullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.timestamps(true, true);

    table.unique(['user_id', 'role_id', 'tenant_id']);
    table.index('user_id');
    table.index('tenant_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('user_roles');
};
