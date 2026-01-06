exports.up = function(knex) {
  return knex.schema.createTable('orders', table => {
    table.increments('id').primary();
    table.integer('tenant_id').unsigned().notNullable().references('id').inTable('tenants').onDelete('CASCADE');
    table.integer('customer_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('order_number', 50).notNullable().unique();
    table.enum('status', ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']).defaultTo('pending');
    table.decimal('subtotal', 10, 2).notNullable();
    table.decimal('discount', 10, 2).defaultTo(0);
    table.decimal('tax', 10, 2).defaultTo(0);
    table.decimal('shipping', 10, 2).defaultTo(0);
    table.decimal('total', 10, 2).notNullable();
    table.enum('payment_method', ['cod', 'stripe', 'paypal']).defaultTo('cod');
    table.enum('payment_status', ['pending', 'paid', 'failed', 'refunded']).defaultTo('pending');
    table.string('payment_intent_id', 255);
    table.json('shipping_address_json');
    table.json('billing_address_json');
    table.text('customer_notes');
    table.text('admin_notes');
    table.timestamps(true, true);

    table.index('tenant_id');
    table.index('customer_id');
    table.index('order_number');
    table.index('status');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('orders');
};
