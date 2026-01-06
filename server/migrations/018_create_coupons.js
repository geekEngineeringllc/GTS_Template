exports.up = function(knex) {
  return knex.schema.createTable('coupons', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.string('code', 50).notNullable();
    table.enum('type', ['percentage', 'fixed']).notNullable();
    table.decimal('value', 10, 2).notNullable();
    table.decimal('min_total', 10, 2).defaultTo(0);
    table.integer('max_uses').nullable();
    table.integer('used_count').defaultTo(0);
    table.timestamp('start_at').nullable();
    table.timestamp('end_at').nullable();
    table.boolean('active').defaultTo(true);
    table.timestamps(true, true);

    table.unique(['tenant_id', 'code']);
    table.index('tenant_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('coupons');
};
