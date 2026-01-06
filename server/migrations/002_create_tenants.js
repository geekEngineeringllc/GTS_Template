exports.up = function(knex) {
  return knex.schema.createTable('tenants', table => {
    table.increments('id').primary();
    table.string('name', 255).notNullable();
    table.string('slug', 100).notNullable().unique();
    table.integer('plan_id').unsigned().references('id').inTable('plans').onDelete('SET NULL');
    table.enum('status', ['pending', 'active', 'suspended', 'cancelled']).defaultTo('pending');
    table.json('theme_json').comment('Logo, colors, fonts');
    table.json('settings_json').comment('Shop settings, tax, shipping');
    table.string('contact_email', 255);
    table.string('contact_phone', 50);
    table.text('address');
    table.timestamps(true, true);

    table.index('slug');
    table.index('status');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('tenants');
};
