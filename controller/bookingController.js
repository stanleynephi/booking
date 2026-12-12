/**controller works with the bookingModel to run create function */
const bookingModel = require("../model/bookingModel")

/**get all the booking data from our database and connect the model to the routes */
async function getBooking(req, res) {
  try {
    const bookings = await bookingModel.getBookings(req.owner.id)

    if (bookings === null) {
      return res.status(404).json({ error: "No bookings available" })
    }

    console.log("these are the current bookigns in our database", bookings)
    return res.status(200).json(bookings)
  } catch (error) {
    throw error
  }
}

//export
module.exports = {
  getBooking,
}
