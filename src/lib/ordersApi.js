import { supabase } from './supabase'

export async function createOrder({ fullName, phone, email, address, county, town, notes, items, subtotal, deliveryFee, total }) {
  if (!supabase) {
    console.info('[orders] would create order:', { fullName, phone, items, total })
    return { error: null, orderId: `LOCAL-${Date.now()}` }
  }

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      customer_name: fullName, customer_phone: phone, customer_email: email,
      delivery_address: address, county, town, delivery_notes: notes,
      subtotal, delivery_fee: deliveryFee, total, status: 'pending', payment_status: 'unpaid',
    })
    .select()
    .single()

  if (error) return { error }

  const orderItems = items.map((i) => ({
    order_id: order.id, product_id: i.productId, product_name: i.name,
    size: i.size, color: i.color, quantity: i.quantity, unit_price: i.price,
  }))
  const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
  if (itemsError) return { error: itemsError }

  return { error: null, orderId: order.id }
}
