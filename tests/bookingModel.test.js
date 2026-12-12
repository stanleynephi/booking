jest.mock("../database/supabaseClient", () => ({
  from: jest.fn(),
}))

const supabase = require("../database/supabaseClient")
const bookingModel = require("../model/bookingModel")

describe("bookingModel.getBookings", () => {
  afterEach(() => jest.clearAllMocks())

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
    supabase.from.mockReturnValue(query)

    await expect(bookingModel.getBookings("owner-1")).resolves.toEqual(bookings)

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
    supabase.from.mockReturnValue(query)

    await expect(bookingModel.getBookings("owner-1")).rejects.toThrow(
      "Failed to retrieve bookings: query failed",
    )
  })
})
