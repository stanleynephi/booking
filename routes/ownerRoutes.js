//set up signup and login routes to allow show owners to signup and login into account
const express = require("express")
const router = express.Router()
const controller = require("../controller/ownerController")
const googlecontroller = require("../controller/authController")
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

const googleLogin = requireHandler(
  googlecontroller,
  "authController",
  "googleLogin",
)
const getuserInformation = requireHandler(
  controller,
  "ownerController",
  "getuserInformation",
)
const deleteUser = requireHandler(controller, "ownerController", "deleteUser")
const logout = requireHandler(controller, "ownerController", "logout")
const requireAuth = requireHandler(authenticate, "middleware", "requireAuth")
const requireOwner = requireHandler(authenticate, "middleware", "requireOwner")

//router to sign up user.
/**once the singup router is hit, the user should have the opportunity to be redirected to the
 *oauth where they can use their google account to signup
 */
router.get("/signup", googleLogin)

// Logout does not require a valid access token so expired sessions can be cleared.
router.post("/logout", logout)

//routes to get owner information
router.get("/profile", requireAuth, requireOwner, getuserInformation)

//delete owner data
router.delete("/delete/user", requireAuth, requireOwner, deleteUser)

//export the data in this module
module.exports = router
