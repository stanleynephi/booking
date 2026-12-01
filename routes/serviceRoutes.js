const express = require("express")
const error = require("../utils/index")
const controller = require("../controller/serviceController")
const validationRules = require("../utils/shopvalidation")

const router = express.Router()

router.get("/:shopId/services", controller.getShopServices)
router.post(
  "/:shopId/newservices",
  validationRules.createService(),
  validationRules.validate,
  error.handleError(controller.addShopService),
)

module.exports = router
