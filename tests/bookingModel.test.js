const bookingModel = require("../model/bookingModel")

describe("bookingModel.getBookings", () => {
  it("returns related bookings only for shops owned by the requested owner", async () => {
    const bookings = [
      {
        id: "booking-1",
        shops: { id: "shop-1", name: "Example Shop" },
        services: { id: "service-1", name: "Haircut" },
      },
    ]
    const query = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ data: bookings, error: null }),
    }
    const supabase = { from: jest.fn().mockReturnValue(query) }

    await expect(
      bookingModel.getBookings("owner-1", supabase),
    ).resolves.toEqual(bookings)

    expect(supabase.from).toHaveBeenCalledWith("bookings")
    expect(query.select).toHaveBeenCalledWith(
      "*, shops:shops!inner(*), services:services(*)",
    )
    expect(query.eq).toHaveBeenCalledWith("shops.owner_id", "owner-1")
  })

  it("throws when retrieving bookings fails", async () => {
    const query = {
      select: jest.fn().mockReturnThis(),
      eq: jest
        .fn()
        .mockResolvedValue({ data: null, error: { message: "query failed" } }),
    }
    const supabase = { from: jest.fn().mockReturnValue(query) }

    await expect(bookingModel.getBookings("owner-1", supabase)).rejects.toThrow(
      "Failed to retrieve bookings: query failed",
    )
  })
})

describe("bookingModel.updateBookingStatus", () => {
  it("updates the requested booking using the authenticated user's client", async () => {
    const booking = { id: "booking-1", status: "confirmed" }
    const query = {
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: booking, error: null }),
    }
    const supabase = { from: jest.fn().mockReturnValue(query) }

    await expect(
      bookingModel.updateBookingStatus("booking-1", "confirmed", supabase),
    ).resolves.toEqual(booking)

    expect(supabase.from).toHaveBeenCalledWith("bookings")
    expect(query.update).toHaveBeenCalledWith({ status: "confirmed" })
    expect(query.eq).toHaveBeenCalledWith("id", "booking-1")
    expect(query.select).toHaveBeenCalledWith("id, status")
  })

  it("throws when updating the booking fails", async () => {
    const query = {
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      maybeSingle: jest
        .fn()
        .mockResolvedValue({ data: null, error: { message: "update failed" } }),
    }
    const supabase = { from: jest.fn().mockReturnValue(query) }

    await expect(
      bookingModel.updateBookingStatus("booking-1", "confirmed", supabase),
    ).rejects.toThrow("Failed to update booking status: update failed")
  })
})
