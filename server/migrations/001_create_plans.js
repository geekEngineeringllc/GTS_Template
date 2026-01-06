exports.up = function(knex) {
  return knex.schema.createTable('plans', table => {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.text('description');
    table.decimal('price', 10, 2).notNullable().defaultTo(0);
    table.json('limits_json').comment('Product limits, user limits, feature flags');
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('plans');
};
