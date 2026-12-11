/**this routes is for owners part...
 *get the shop based on the owners id, delete, update and create new shops..
 *this is for the owners part of the webservice
 */

const express = require("express")
const router = express.Router()
const error = require("../utils/index")
const controller = require("../controller/shopController")
const authenticate = require("../utils/middleware")
const validationRules = require("../utils/shopvalidation")

//shop categories get the shop categories from the category table
router.get("/categories", controller.shopCategories)

//get shop based on the user that is logged in and the user id as a shop owner
router.get("/getshop", controller.getShopByOwnerID)

//post to add new shope data to the system
router.post(
  "/newshop",
  validationRules.createShops(),
  validationRules.validate,
  error.handleError(controller.addNewShop),
)

// Update or delete a shop only when it belongs to the authenticated owner.
router.put(
  "/:id",
  validationRules.shopId(),
  validationRules.updateShop(),
  validationRules.validate,
  error.handleError(controller.updateShop),
)

//delete shops based on the shop id
router.delete(
  "/:id",
  validationRules.shopId(),
  validationRules.validate,
  error.handleError(controller.deleteShop),
)

//this route will allow shop owner to create shop openinig and closing hours and also allow them to update the shop opening and closing hours

//export the router module to the index.js
module.exports = router
