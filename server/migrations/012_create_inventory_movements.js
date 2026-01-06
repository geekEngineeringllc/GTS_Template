exports.up = function(knex) {
  return knex.schema.createTable('inventory_movements', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.integer('variant_id').unsigned().nullable().references('id').inTable('product_variants').onDelete('SET NULL');
    table.enum('type', ['in', 'out', 'adjustment']).notNullable();
    table.integer('qty').notNullable();
    table.string('reason', 255);
    table.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index('tenant_id');
    table.index('product_id');
    table.index('created_at');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('inventory_movements');
};
