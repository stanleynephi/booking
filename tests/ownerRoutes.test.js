//Tests for the owner routes: signup redirect and requireAuth-protected profile route
process.env.SUPABASE_URL = process.env.SUPABASE_URL || "http://localhost:54321"
process.env.SUPABASE_KEY = process.env.SUPABASE_KEY || "test-key"
process.env.PORT = process.env.PORT || "2001"

jest.mock("../database/supabaseClient", () => ({
  auth: { getUser: jest.fn() },
  from: jest.fn(),
}))
jest.mock("../database/supabaseAdmin", () => ({ from: jest.fn() }))
jest.mock("../utils/supabaseAuthClient", () => jest.fn())

const express = require("express")
const request = require("supertest")
const cookieParser = require("cookie-parser")
const supabase = require("../database/supabaseClient")
const ownerModel = require("../model/ownermodel")
const ownerRoutes = require("../routes/ownerRoutes")

function mockOwnerRole(role = "owner") {
  const query = {
    select: jest.fn(),
    eq: jest.fn(),
    maybeSingle: jest.fn().mockResolvedValue({ data: { role }, error: null }),
  }
  query.select.mockReturnValue(query)
  query.eq.mockReturnValue(query)
  supabase.from.mockReturnValue(query)
}

function buildApp() {
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use("/owner", ownerRoutes)
  app.use((err, req, res, next) => {
    res.status(500).json({ error: err.message })
  })
  return app
}

describe("owner routes", () => {
  afterEach(() => jest.clearAllMocks())

  describe("GET /owner/signup", () => {
    it("redirects the user to the google oauth url", async () => {
      const oauthUrl = "https://accounts.google.com/o/oauth2/auth?client_id=x"
      const mockAuthClient = {
        auth: {
          signInWithOAuth: jest
            .fn()
            .mockResolvedValue({ data: { url: oauthUrl }, error: null }),
        },
      }
      require("../utils/supabaseAuthClient").mockReturnValue(mockAuthClient)

      const res = await request(buildApp()).get("/owner/signup")

      expect(res.status).toBe(302)
      expect(res.headers.location).toBe(oauthUrl)
    })

    it("returns 400 when the oauth signin fails", async () => {
      const mockAuthClient = {
        auth: {
          signInWithOAuth: jest
            .fn()
            .mockResolvedValue({ data: null, error: new Error("oauth down") }),
        },
      }
      require("../utils/supabaseAuthClient").mockReturnValue(mockAuthClient)

      const res = await request(buildApp()).get("/owner/signup")

      expect(res.status).toBe(400)
      expect(res.body.error).toBe("oauth down")
    })

    it("passes errors from the controller to the error handler", async () => {
      require("../utils/supabaseAuthClient").mockImplementation(() => {
        throw new Error("client init failed")
      })

      const res = await request(buildApp()).get("/owner/signup")

      expect(res.status).toBe(500)
      expect(res.body.error).toBe("client init failed")
    })
  })

  describe("GET /owner/profile", () => {
    it("returns 404 when the owner id is not in the database", async () => {
      mockOwnerRole()
      supabase.auth.getUser.mockResolvedValue({
        data: { user: { id: "owner-1", email: "owner@example.com" } },
        error: null,
      })
      ownerModel.userinformation = jest.fn().mockResolvedValue([])

      const res = await request(buildApp())
        .get("/owner/profile")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(404)
      expect(res.body.error).toBe("No user found under provided id")
    })

    it("returns 402 when no session cookie is present", async () => {
      const res = await request(buildApp()).get("/owner/profile")

      expect(res.status).toBe(402)
      expect(res.body.error).toBe("No session cookie found")
    })

    it("returns 401 when the session token is invalid", async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: new Error("expired"),
      })

      const res = await request(buildApp())
        .get("/owner/profile")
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
        .get("/owner/profile")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(200)
      expect(res.body).toEqual(owner)
    })
  })
})
