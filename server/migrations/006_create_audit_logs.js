exports.up = function(knex) {
  return knex.schema.createTable('audit_logs', table => {
    table.increments('id').primary();
    table.integer('actor_user_id').unsigned().nullable().references('id').inTable('users').onDelete('SET NULL');
    table.integer('tenant_id').unsigned().nullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.string('action', 100).notNullable();
    table.string('entity', 100).notNullable();
    table.integer('entity_id').unsigned();
    table.json('meta_json').comment('Before/after values, IP, user agent');
    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index('actor_user_id');
    table.index('tenant_id');
    table.index('entity');
    table.index('created_at');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('audit_logs');
};
