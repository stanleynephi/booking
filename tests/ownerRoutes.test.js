//Tests for owner routes with authentication applied at the /owner mount.
process.env.SUPABASE_URL = process.env.SUPABASE_URL || "http://localhost:54321"
process.env.SUPABASE_KEY = process.env.SUPABASE_KEY || "test-key"
process.env.PORT = process.env.PORT || "2001"

jest.mock("../database/supabaseClient", () => ({
  auth: { getUser: jest.fn() },
  from: jest.fn(),
}))
jest.mock("../database/supabaseUserClient", () => jest.fn())
jest.mock("../database/supabaseAdmin", () => ({ from: jest.fn() }))
jest.mock("../utils/supabaseAuthClient", () => jest.fn())
jest.mock("../model/bookingModel", () => ({
  getBookings: jest.fn(),
  updateBookingStatus: jest.fn(),
}))

const express = require("express")
const request = require("supertest")
const cookieParser = require("cookie-parser")
const supabase = require("../database/supabaseClient")
const createUserSupabaseClient = require("../database/supabaseUserClient")
const ownerModel = require("../model/ownermodel")
const bookingModel = require("../model/bookingModel")
const ownerRoutes = require("../routes/ownerRoutes")
const authenticate = require("../utils/middleware")
let userSupabase

function mockOwnerRole(role = "owner") {
  const query = {
    select: jest.fn(),
    eq: jest.fn(),
    maybeSingle: jest.fn().mockResolvedValue({ data: { role }, error: null }),
  }
  query.select.mockReturnValue(query)
  query.eq.mockReturnValue(query)
  userSupabase = { from: jest.fn().mockReturnValue(query) }
  createUserSupabaseClient.mockReturnValue(userSupabase)
}

function buildApp() {
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  // Match index.js: authentication is applied once to the whole /owner router.
  app.use("/owner", authenticate.requireAuth, ownerRoutes)
  app.use((err, req, res, next) => {
    res.status(500).json({ error: err.message })
  })
  return app
}

describe("owner routes", () => {
  afterEach(() => jest.clearAllMocks())

  describe("GET /owner/profile/me", () => {
    it("returns 404 when the owner id is not in the database", async () => {
      mockOwnerRole()
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })
      ownerModel.userinformation = jest.fn().mockResolvedValue([])

      const res = await request(buildApp())
        .get("/owner/profile/me")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(404)
      expect(res.body.error).toBe("No user found under provided id")
    })

    it("returns 401 when no session cookie is present", async () => {
      const res = await request(buildApp()).get("/owner/profile/me")

      expect(res.status).toBe(401)
      expect(res.body.error).toBe("No session cookie found")
    })

    it("returns 401 when the session token is invalid", async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: new Error("expired"),
      })

      const res = await request(buildApp())
        .get("/owner/profile/me")
        .set("Cookie", "sb-access-token=bad-token")

      expect(res.status).toBe(401)
      expect(res.body.error).toBe("Invalid or expired session")
    })

    it("returns owner information when authenticated", async () => {
      mockOwnerRole()
      const owner = [{ id: "owner-1", email: "owner@example.com" }]
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })
      ownerModel.userinformation = jest.fn().mockResolvedValue(owner)

      const res = await request(buildApp())
        .get("/owner/profile/me")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(200)
      expect(res.body).toEqual(owner)
    })
  })

  describe("GET /owner/bookings", () => {
    it("returns bookings for shops owned by the authenticated owner", async () => {
      const bookings = [{ id: "booking-1" }, { id: "booking-2" }]
      mockOwnerRole()
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })
      bookingModel.getBookings.mockResolvedValue(bookings)

      const res = await request(buildApp())
        .get("/owner/bookings")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(200)
      expect(res.body).toEqual(bookings)
      expect(bookingModel.getBookings).toHaveBeenCalledWith(
        "owner-1",
        userSupabase,
      )
      expect(createUserSupabaseClient).toHaveBeenCalledWith("good-token")
    })

    it("returns an empty list when there are no bookings", async () => {
      mockOwnerRole()
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })
      bookingModel.getBookings.mockResolvedValue([])

      const res = await request(buildApp())
        .get("/owner/bookings")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(200)
      expect(res.body).toEqual([])
    })

    it("rejects authenticated users without the owner role", async () => {
      mockOwnerRole("customer")
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "user-1", email: "user@example.com" } },
        error: null,
      })

      const res = await request(buildApp())
        .get("/owner/bookings")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(403)
      expect(res.body.error).toBe("Access denied")
      expect(bookingModel.getBookings).not.toHaveBeenCalled()
    })

    it("rejects unauthenticated requests", async () => {
      const res = await request(buildApp()).get("/owner/bookings")

      expect(res.status).toBe(401)
      expect(res.body.error).toBe("No session cookie found")
      expect(bookingModel.getBookings).not.toHaveBeenCalled()
    })
  })

  describe("PATCH /owner/bookings/:bookingId/status", () => {
    const bookingId = "11111111-1111-4111-8111-111111111111"

    it("updates status using the authenticated owner's Supabase client", async () => {
      const booking = { id: bookingId, status: "confirmed" }
      mockOwnerRole()
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })
      bookingModel.updateBookingStatus.mockResolvedValue(booking)

      const res = await request(buildApp())
        .patch(`/owner/bookings/${bookingId}/status`)
        .set("Cookie", "sb-access-token=good-token")
        .send({ status: "confirmed" })

      expect(res.status).toBe(200)
      expect(res.body).toEqual(booking)
      expect(bookingModel.updateBookingStatus).toHaveBeenCalledWith(
        bookingId,
        "confirmed",
        userSupabase,
      )
    })

    it("rejects unsupported booking statuses", async () => {
      mockOwnerRole()
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })

      const res = await request(buildApp())
        .patch(`/owner/bookings/${bookingId}/status`)
        .set("Cookie", "sb-access-token=good-token")
        .send({ status: "invalid" })

      expect(res.status).toBe(400)
      expect(bookingModel.updateBookingStatus).not.toHaveBeenCalled()
    })
  })
})
