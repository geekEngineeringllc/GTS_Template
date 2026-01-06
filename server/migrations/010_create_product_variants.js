exports.up = function(knex) {
  return knex.schema.createTable('product_variants', table => {
    table.increments('id').primary();
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.decimal('price_delta', 10, 2).defaultTo(0);
    table.string('sku', 100).notNullable();
    table.integer('stock_qty').defaultTo(0);
    table.string('barcode', 100);
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);

    table.index('product_id');
    table.index('sku');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('product_variants');
};
