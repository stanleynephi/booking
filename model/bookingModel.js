//database
const supabase = require("../database/supabaseClient")
const bookingModel = {}

/** Get bookings for shops owned by the given owner. */
bookingModel.getBookings = async function (ownerId) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, shops:shops!inner(*), services:services(*)")
    .eq("shops.owner_id", ownerId)
  if (error) {
    throw new Error(`Failed to retrieve bookings: ${error.message}`)
  }

  return data ?? []
}

//export the booking model
module.exports = bookingModel
