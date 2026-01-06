exports.up = function(knex) {
  return knex.schema.createTable('product_attributes', table => {
    table.increments('id').primary();
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.string('key', 100).notNullable();
    table.text('value').notNullable();
    table.timestamps(true, true);

    table.index('product_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('product_attributes');
};
