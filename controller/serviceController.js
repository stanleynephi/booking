const serviceModel = require("../model/serviceModel")
const redis = require("../redis")

//get shop services from the database based on the shop id
//**first we need the shop id and then */
async function getShopServices(req, res) {
  try {
    /**before fetching shop data from the database, check the redis cache to see if the data exist. */
    const cacheKey = `shop:${req.params.shopId}:services`
    const cachedServices = await redis.get(cacheKey)
    if (cachedServices) {
      return res.status(200).json(JSON.parse(cachedServices))
    }
    const services = await serviceModel.getServicesByShop(
      req.params.shopId,
      req.owner.id,
    )
    if (services === null) {
      return res.status(404).json({ error: "Shop not found" })
    }
    // Cache the services for 1 hour
    await redis.set(cacheKey, 3600, JSON.stringify(services))
    return res.status(200).json(services)
  } catch (error) {
    console.error("Failed to retrieve shop services:", error)
    return res.status(500).json({ error: "Failed to retrieve shop services" })
  }
}

//add new services to the service table in the database
async function addShopService(req, res) {
  try {
    const shopID = req.params.shopId || req.body.shop_id
    if (!shopID) {
      return res.status(400).json({ error: "shop_id is required" })
    }

    const service = await serviceModel.addServiceToShop(
      shopID,
      req.owner.id,
      req.body,
    )
    if (!service) {
      return res.status(404).json({ error: "Shop not found" })
    }
    return res.status(201).json(service)
  } catch (error) {
    console.error("Failed to add shop service:", error)
    return res.status(500).json({ error: "Failed to add shop service" })
  }
}

//update funtion for the service.. this allows shop owners to update their services as needed
async function updateShopService(req, res) {
  try {
    const { shopId, serviceId } = req.params
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {}
    const allowedFields = ["name", "duration_minutes", "price"]
    const updates = Object.fromEntries(
      allowedFields
        .filter((field) => Object.hasOwn(body, field))
        .map((field) => [field, body[field]]),
    )

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: "Provide at least one service field to update",
      })
    }

    const service = await serviceModel.updateService(
      shopId,
      req.owner.id,
      serviceId,
      updates,
    )
    if (!service) {
      return res.status(404).json({ error: "Shop or service not found" })
    }

    return res.status(200).json(service)
  } catch (error) {
    console.error("Failed to update shop service:", error)
    return res.status(500).json({ error: "Failed to update shop service" })
  }
}

//delete funtion.. to allow shop owners to delete various shops information
async function deleteShopService(req, res) {
  try {
    const { shopId, serviceId } = req.params
    const deleted = await serviceModel.deleteService(
      shopId,
      req.owner.id,
      serviceId,
    )
    if (!deleted) {
      return res.status(404).json({ error: "Shop or service not found" })
    }

    return res.status(204).end()
  } catch (error) {
    console.error("Failed to delete shop service:", error)
    return res.status(500).json({ error: "Failed to delete shop service" })
  }
}

module.exports = {
  getShopServices,
  addShopService,
  updateShopService,
  deleteShopService,
}
