const serviceModel = require("../model/serviceModel")

//get shop services from the database based on the shop id
async function getShopServices(req, res) {
  //console log the shop id being passed to the backend
  console.log(req.params.shopId, "This is the shop id")

  try {
    const services = await serviceModel.getServicesByShop(
      req.params.shopId,
      req.owner.id,
    )
    if (services === null) {
      return res.status(404).json({ error: "Shop not found" })
    }
    return res.status(200).json(services)
  } catch (error) {
    console.error("Failed to retrieve shop services:", error)
    return res.status(500).json({ error: "Failed to retrieve shop services" })
  }
}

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

module.exports = { getShopServices, addShopService }
