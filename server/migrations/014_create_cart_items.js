exports.up = function(knex) {
  return knex.schema.createTable('cart_items', table => {
    table.increments('id').primary();
    table.integer('cart_id').unsigned().notNullable().references('id').inTable('carts').onDelete('CASCADE');
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.integer('variant_id').unsigned().nullable().references('id').inTable('product_variants').onDelete('SET NULL');
    table.integer('qty').notNullable().defaultTo(1);
    table.decimal('price_snapshot', 10, 2).notNullable();
    table.timestamps(true, true);

    table.index('cart_id');
    table.index('product_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('cart_items');
};
