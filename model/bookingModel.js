//database
const supabase = require("../database/supabaseClient")
const bookingModel = {}

/** Get every booking. Call only from an admin-protected endpoint. */
bookingModel.getBookings = async function () {
  const { data, error } = await supabase.from("bookings").select("*")
  if (error) {
    throw new Error(`Failed to retrieve bookings: ${error.message}`)
  }

  return data ?? []
}

/**model to get available bookings from the database... we will use the shop id
 * and then the clients id to check for bookings made by the clients
 */

//export the booking model
module.exports = bookingModel
