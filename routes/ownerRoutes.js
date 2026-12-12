//set up signup and login routes to allow show owners to signup and login into account
const express = require("express")
const router = express.Router()
const controller = require("../controller/ownerController")
const bookingController = require("../controller/bookingController")
const authenticate = require("../utils/middleware")

/**
 * @typedef {import("express").RequestHandler} RequestHandler
 */

/**
 * Asserts that a named handler exists and is a function at module load time.
 * Fails fast with a clear message instead of crashing on the first request.
 * @param {Object} module - the module whose export is being checked
 * @param {string} moduleName - name of the module (for the error message)
 * @param {string} handlerName - export expected on the module
 * @returns {RequestHandler} the verified handler
 */
function requireHandler(module, moduleName, handlerName) {
  const handler = module && module[handlerName]
  if (typeof handler !== "function") {
    throw new Error(
      `ownerRoutes: expected function "${handlerName}" on module "${moduleName}", ` +
        `got ${handler === undefined ? "undefined" : typeof handler}`,
    )
  }
  return handler
}

const getuserInformation = requireHandler(
  controller,
  "ownerController",
  "getuserInformation",
)
const deleteUser = requireHandler(controller, "ownerController", "deleteUser")
const logout = requireHandler(controller, "ownerController", "logout")
const requireOwner = requireHandler(authenticate, "middleware", "requireOwner")

//router to sign up user.
/**once the singup router is hit, the user should have the opportunity to be redirected to the
 *oauth where they can use their google account to signup
 */

// Logout does not require a valid access token so expired sessions can be cleared.
router.post("/logout", logout)

//routes to get owner information
router.get("/profile/me", requireOwner, getuserInformation)

//owner update
router.put("/profile/update", requireOwner, controller.updateOwnerInformation)

//delete owner data
router.delete("/profile/delete", requireOwner, deleteUser)

//booking routes
router.get("/bookings", requireOwner, bookingController.getBooking)

//update the booking status from pending, confirmed, completed and cancelled
/**check the account type before allowing the update. only shop owner can make these updates to shops that
 * belongs to them
 *
 *
 */

//export the data in this module
module.exports = router
