/**controller works with the bookingModel to run create function */
const bookingModel = require("../model/bookingModel")

/**get all the booking data from our database and connect the model to the routes */
async function getBooking(req, res) {
  try {
    const bookings = await bookingModel.getBookings(req.owner.id, req.supabase)

    if (bookings === null) {
      return res.status(404).json({ error: "No bookings available" })
    }

    console.log("these are the current bookigns in our database", bookings)
    return res.status(200).json(bookings)
  } catch (error) {
    throw error
  }
}

async function updateBookingStatus(req, res) {
  try {
    const booking = await bookingModel.updateBookingStatus(
      req.params.bookingId,
      req.body.status,
      req.supabase,
    )

    if (!booking) {
      return res
        .status(404)
        .json({ error: "Booking not found or not owned by you" })
    }

    return res.status(200).json(booking)
  } catch (error) {
    console.error("Failed to update booking status:", error)
    return res.status(500).json({ error: "Failed to update booking status" })
  }
}

//export
module.exports = {
  getBooking,
  updateBookingStatus,
}
