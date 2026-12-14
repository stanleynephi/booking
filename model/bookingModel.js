const bookingModel = {}

/** Get bookings for shops owned by the given owner. */
bookingModel.getBookings = async function (ownerId, supabase) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, shops:shops!inner(*), services:services(*)")
    .eq("shops.owner_id", ownerId)
  if (error) {
    throw new Error(`Failed to retrieve bookings: ${error.message}`)
  }

  return data ?? []
}

/** Update a booking status; the caller's RLS policy enforces shop ownership. */
bookingModel.updateBookingStatus = async function (
  bookingId,
  status,
  supabase,
) {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", bookingId)
    .select("id, status")
    .maybeSingle()
  if (error) {
    throw new Error(`Failed to update booking status: ${error.message}`)
  }

  return data
}

//export the booking model
module.exports = bookingModel
