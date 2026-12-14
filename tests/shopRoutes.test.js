//Tests for the shop routes: POST /shops/newshop (add new shop)
process.env.SUPABASE_URL = process.env.SUPABASE_URL || "http://localhost:54321"
process.env.SUPABASE_KEY = process.env.SUPABASE_KEY || "test-key"
process.env.PORT = process.env.PORT || "2001"

jest.mock("../database/supabaseClient", () => ({
  auth: { getUser: jest.fn() },
}))

const express = require("express")
const request = require("supertest")
const cookieParser = require("cookie-parser")
const supabase = require("../database/supabaseClient")
const shopModel = require("../model/shopmodel")
const shopRoutes = require("../routes/shoproutes")
const authenticate = require("../utils/middleware")

function buildApp() {
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use("/shops", authenticate.requireAuth, shopRoutes)
  app.use((err, req, res, next) => {
    res.status(500).json({ error: err.message })
  })
  return app
}

//helper to make the auth middleware pass
function mockAuthAsOwner() {
  supabase.auth.getUser.mockResolvedValue({
    data: { user: { id: "owner-1", email: "owner@example.com" } },
    error: null,
  })
}

describe("shop routes", () => {
  afterEach(() => jest.clearAllMocks())

  describe("PATCH /shops/:id", () => {
    const shopId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"

    it("updates an owned shop and returns the updated data", async () => {
      mockAuthAsOwner()
      const updatedShop = { id: shopId, owner_id: "owner-1", name: "Updated Shop" }
      jest.spyOn(shopModel, "updateShop").mockResolvedValue(updatedShop)

      const res = await request(buildApp())
        .patch(`/shops/${shopId}`)
        .set("Cookie", "sb-access-token=good-token")
        .send({ name: "Updated Shop" })

      expect(res.status).toBe(200)
      expect(res.body).toEqual(updatedShop)
      expect(shopModel.updateShop).toHaveBeenCalledWith(shopId, "owner-1", {
        name: "Updated Shop",
      })
    })

    it("returns 404 when the shop is not owned by the current user", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "updateShop").mockResolvedValue(null)

      const res = await request(buildApp())
        .patch(`/shops/${shopId}`)
        .set("Cookie", "sb-access-token=good-token")
        .send({ description: "Updated description" })

      expect(res.status).toBe(404)
      expect(shopModel.updateShop).toHaveBeenCalledWith(shopId, "owner-1", {
        description: "Updated description",
      })
    })
  })

  describe("DELETE /shops/:id", () => {
    const shopId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"

    it("deletes an owned shop", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "deleteShop").mockResolvedValue({ id: shopId })

      const res = await request(buildApp())
        .delete(`/shops/${shopId}`)
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(204)
      expect(shopModel.deleteShop).toHaveBeenCalledWith(shopId, "owner-1")
    })

    it("returns 404 when the shop is not owned by the current user", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "deleteShop").mockResolvedValue(null)

      const res = await request(buildApp())
        .delete(`/shops/${shopId}`)
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(404)
      expect(shopModel.deleteShop).toHaveBeenCalledWith(shopId, "owner-1")
    })
  })

  describe("GET /shops/categories", () => {
    it("returns the categories fetched by the model", async () => {
      mockAuthAsOwner()
      const categories = [
        { id: "category-1", name: "Salon" },
        { id: "category-2", name: "Barber" },
      ]
      jest.spyOn(shopModel, "shopCategories").mockResolvedValue(categories)

      const res = await request(buildApp())
        .get("/shops/categories")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(200)
      expect(res.body).toEqual(categories)
      expect(shopModel.shopCategories).toHaveBeenCalledTimes(1)
    })

    it("returns 500 when the categories query fails", async () => {
      mockAuthAsOwner()
      jest
        .spyOn(shopModel, "shopCategories")
        .mockRejectedValue(new Error("query failed"))

      const res = await request(buildApp())
        .get("/shops/categories")
        .set("Cookie", "sb-access-token=good-token")

      expect(res.status).toBe(500)
      expect(res.body).toEqual({
        success: false,
        message: "Failed to retrieve shop categories",
      })
    })
  })

  describe("POST /shops/newshop", () => {
    const validShop = {
      name: "Test Shop",
      category_id: "4fe56fdf-c983-46fd-a915-b184eaddbb96",
      description: "A test shop",
      location: "Accra",
      phone: "+233201234567",
      opening_time: "08:00",
      closing_time: "18:00",
      working_days: ["Monday", "Tuesday", "Wednesday"],
    }

    it("returns 401 when no session cookie is present", async () => {
      const res = await request(buildApp())
        .post("/shops/newshop")
        .send(validShop)

      expect(res.status).toBe(401)
      expect(res.body.error).toBe("No session cookie found")
    })

    it("returns 401 when the session token is invalid", async () => {
      supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: new Error("expired"),
      })

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=bad-token")
        .send(validShop)

      expect(res.status).toBe(401)
      expect(res.body.error).toBe("Invalid or expired session")
    })

    it("returns 400 when validation fails (missing name)", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "addnewshop")
      const { name, ...invalidShop } = validShop

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=good-token")
        .send(invalidShop)

      expect(res.status).toBe(400)
      expect(res.body.errors[0].message).toBe("name is required")
      //the model should never be called when validation fails
      expect(shopModel.addnewshop).not.toHaveBeenCalled()
    })

    it("returns 400 when validation fails (bad phone format)", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "addnewshop")

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=good-token")
        .send({ ...validShop, phone: "0201234567" })

      expect(res.status).toBe(400)
      expect(res.body.errors[0].message).toContain(
        "phone must be a valid Ghana number",
      )
      expect(shopModel.addnewshop).not.toHaveBeenCalled()
    })

    it("returns 400 when closing_time is not later than opening_time", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "addnewshop")

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=good-token")
        .send({
          ...validShop,
          opening_time: "18:00",
          closing_time: "08:00",
        })

      expect(res.status).toBe(400)
      expect(res.body.errors[0].message).toBe(
        "closing_time must be later than opening_time",
      )
      expect(shopModel.addnewshop).not.toHaveBeenCalled()
    })

    it("returns 400 when working_days contains an invalid day", async () => {
      mockAuthAsOwner()
      jest.spyOn(shopModel, "addnewshop")

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=good-token")
        .send({ ...validShop, working_days: ["Monday", "Funday"] })

      expect(res.status).toBe(400)
      expect(res.body.errors[0].message).toBe(
        "working_days contains an invalid day",
      )
      expect(shopModel.addnewshop).not.toHaveBeenCalled()
    })

    it("returns 201 with the created shop on success", async () => {
      mockAuthAsOwner()
      const createdShop = { id: "shop-1", ...validShop, slug: "test-shop" }
      jest.spyOn(shopModel, "addnewshop").mockResolvedValue(createdShop)

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=good-token")
        .send(validShop)

      expect(res.status).toBe(201)
      expect(res.body).toEqual(createdShop)
      //the controller passes the owner id from the session and the shop data
      expect(shopModel.addnewshop).toHaveBeenCalledWith({
        owner_id: "owner-1",
        ...validShop,
      })
    })

    it("returns 500 when the database insert fails", async () => {
      mockAuthAsOwner()
      jest
        .spyOn(shopModel, "addnewshop")
        .mockRejectedValue(new Error("Failed database query: insert failed"))

      const res = await request(buildApp())
        .post("/shops/newshop")
        .set("Cookie", "sb-access-token=good-token")
        .send(validShop)

      expect(res.status).toBe(500)
      expect(res.body.success).toBe(false)
      expect(res.body.message).toBe("Failed to add new shop")
    })
  })
})
