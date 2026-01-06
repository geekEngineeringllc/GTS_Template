exports.up = function(knex) {
  return knex.schema.createTable('products', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.integer('category_id').unsigned().nullable().references('id').inTable('categories').onDelete('SET NULL');
    table.string('name', 255).notNullable();
    table.string('slug', 255).notNullable();
    table.text('description');
    table.decimal('price', 10, 2).notNullable();
    table.decimal('compare_at_price', 10, 2).nullable();
    table.decimal('cost', 10, 2).nullable();
    table.string('sku', 100).notNullable();
    table.string('barcode', 100);
    table.integer('stock_qty').defaultTo(0);
    table.boolean('track_inventory').defaultTo(true);
    table.string('brand', 100);
    table.json('tags_json');
    table.enum('status', ['draft', 'active', 'archived']).defaultTo('draft');
    table.integer('sort_order').defaultTo(0);
    table.timestamps(true, true);

    table.unique(['tenant_id', 'slug']);
    table.unique(['tenant_id', 'sku']);
    table.index('tenant_id');
    table.index('category_id');
    table.index('status');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('products');
};
