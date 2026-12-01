const supabase = require("../database/supabaseClient")

async function shopIsOwnedBy(shopID, ownerID) {
  console.log(shopID)
  const { data, error } = await supabase
    .from("shops")
    .select("id")
    .eq("id", shopID)
    .eq("owner_id", ownerID)
    .maybeSingle()

  if (error)
    throw new Error(`Failed to verify shop ownership: ${error.message}`)
  return Boolean(data)
}

async function getServicesByShop(shopID, ownerID) {
  //if there is an error validating who owns the shop
  if (!(await shopIsOwnedBy(shopID, ownerID))) return null

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("shop_id", shopID)
    .order("created_at", { ascending: true })

  if (error)
    throw new Error(`Failed to retrieve shop services: ${error.message}`)
  return data || []
}

async function addServiceToShop(shopID, ownerID, service) {
  if (!(await shopIsOwnedBy(shopID, ownerID))) return null

  const { data, error } = await supabase
    .from("services")
    .insert({
      shop_id: shopID,
      name: service.name,
      duration_minutes: service.duration_minutes,
      price: service.price,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to add shop service: ${error.message}`)
  return data
}

module.exports = { getServicesByShop, addServiceToShop }
