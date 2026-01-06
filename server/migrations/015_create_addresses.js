exports.up = function(knex) {
  return knex.schema.createTable('addresses', table => {
    table.increments('id').primary();
    table.integer('customer_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.string('full_name', 255);
    table.string('phone', 50);
    table.string('line1', 500).notNullable();
    table.string('line2', 500);
    table.string('city', 100).notNullable();
    table.string('state', 100);
    table.string('zip', 20);
    table.string('country', 100).notNullable().defaultTo('US');
    table.boolean('is_default').defaultTo(false);
    table.timestamps(true, true);

    table.index('customer_id');
    table.index('tenant_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('addresses');
};
