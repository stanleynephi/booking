const express = require("express")
const error = require("../utils/index")
const controller = require("../controller/serviceController")
const validationRules = require("../utils/shopvalidation")

const router = express.Router()

//get all the services based on the shop id
router.get(
  "/:shopId",
  validationRules.serviceShopId(),
  validationRules.validate,
  controller.getShopServices,
)

router.post(
  "/:shopId/newservices",
  validationRules.serviceShopId(),
  validationRules.createService(),
  validationRules.validate,
  error.handleError(controller.addShopService),
)

router.patch(
  "/:shopId/services/:serviceId",
  validationRules.serviceShopId(),
  validationRules.serviceId(),
  validationRules.updateService(),
  validationRules.validate,
  error.handleError(controller.updateShopService),
)

router.delete(
  "/:shopId/services/:serviceId",
  validationRules.serviceShopId(),
  validationRules.serviceId(),
  validationRules.deleteService(),
  validationRules.validate,
  error.handleError(controller.deleteShopService),
)

module.exports = router
