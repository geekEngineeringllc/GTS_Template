exports.up = function(knex) {
  return knex.schema.createTable('product_images', table => {
    table.increments('id').primary();
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.string('url', 500).notNullable();
    table.string('alt_text', 255);
    table.integer('sort_order').defaultTo(0);
    table.timestamps(true, true);

    table.index('product_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('product_images');
};
