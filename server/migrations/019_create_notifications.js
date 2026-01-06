exports.up = function(knex) {
  return knex.schema.createTable('notifications', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().nullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('title', 255).notNullable();
    table.text('body').notNullable();
    table.string('type', 50).defaultTo('info');
    table.json('meta_json');
    table.timestamp('read_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index('tenant_id');
    table.index('user_id');
    table.index('read_at');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('notifications');
};
