exports.up = function(knex) {
  return knex.schema.createTable('carts', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.integer('customer_id').unsigned().nullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('session_id', 255).comment('For guest carts');
    table.timestamps(true, true);

    table.index('tenant_id');
    table.index('customer_id');
    table.index('session_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('carts');
};
