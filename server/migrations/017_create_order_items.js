exports.up = function(knex) {
  return knex.schema.createTable('order_items', table => {
    table.increments('id').primary();
    table.integer('order_id').unsigned().notNullable().references('id').inTable('orders').onDelete('CASCADE');
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('RESTRICT');
    table.integer('variant_id').unsigned().nullable().references('id').inTable('product_variants').onDelete('SET NULL');
    table.string('product_name', 255).notNullable();
    table.string('variant_name', 255);
    table.integer('qty').notNullable();
    table.decimal('price_snapshot', 10, 2).notNullable();
    table.decimal('total', 10, 2).notNullable();
    table.timestamps(true, true);

    table.index('order_id');
    table.index('product_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('order_items');
};
