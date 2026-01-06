exports.up = function(knex) {
  return knex.schema.createTable('categories', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.string('slug', 255).notNullable();
    table.text('description');
    table.integer('parent_id').unsigned().nullable().references('id').inTable('categories').onDelete('SET NULL');
    table.string('image_url', 500);
    table.integer('sort_order').defaultTo(0);
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);

    table.unique(['tenant_id', 'slug']);
    table.index('tenant_id');
    table.index('parent_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('categories');
};
