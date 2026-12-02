const supabase = require("../database/supabaseClient")

async function shopIsOwnedBy(shopID, ownerID) {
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
  //check if the current shop belongs to the currently logged in user
  //use the shop id to check the shop table and make sure the user id matches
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

//update the services information controller
async function updateService(shopID, ownerID, serviceID, updates) {
  if (!(await shopIsOwnedBy(shopID, ownerID))) return null

  // Only allow service fields to be changed; shop_id must remain unchanged.
  const serviceUpdates = {}
  for (const field of ["name", "duration_minutes", "price"]) {
    if (updates[field] !== undefined) serviceUpdates[field] = updates[field]
  }

  const { data, error } = await supabase
    .from("services")
    .update(serviceUpdates)
    .eq("id", serviceID)
    .eq("shop_id", shopID)
    .select()
    .maybeSingle()

  if (error) throw new Error(`Failed to update shop service: ${error.message}`)
  return data
}

//delete services controller
async function deleteService(shopID, ownerID, serviceID) {
  if (!(await shopIsOwnedBy(shopID, ownerID))) return null

  const { data, error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceID)
    .eq("shop_id", shopID)
    .select()
    .maybeSingle()

  if (error) throw new Error(`Failed to delete shop service: ${error.message}`)
  return data
}

module.exports = {
  getServicesByShop,
  addServiceToShop,
  updateService,
  deleteService,
}
