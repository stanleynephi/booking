//require express validator and set up validation rules for the shop
const { body, param, validationResult, checkExact } = require("express-validator")
const shopValidation = {}

// Rules for POST /api/shops (creating a new shop)
shopValidation.createShops = () => {
  const rules = [
    body("name")
      .notEmpty()
      .withMessage("name is required")
      .bail()
      .isString()
      .withMessage("name must be text")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("name must be between 2 and 100 characters"),

    body("category_id")
      .isString()
      .withMessage("category_id must be text")
      .trim()
      .isUUID()
      .withMessage("category_id must be a valid UUID"),

    body("description")
      .optional({ nullable: true })
      .isString()
      .withMessage("description must be text")
      .trim()
      .isLength({ max: 500 })
      .withMessage("description must be under 500 characters"),

    body("location")
      .optional({ nullable: true })
      .isString()
      .withMessage("location must be text")
      .trim()
      .isLength({ max: 150 })
      .withMessage("location must be under 150 characters"),

    body("phone")
      .optional({ nullable: true })
      .isString()
      .withMessage("phone must be text")
      .trim()
      .matches(/^\+233[0-9]{9}$/)
      .withMessage(
        "phone must be a valid Ghana number in the format +233XXXXXXXXX",
      ),

    body("opening_time")
      .notEmpty()
      .withMessage("opening_time is required")
      .bail()
      .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
      .withMessage("opening_time must use HH:mm format"),

    body("closing_time")
      .notEmpty()
      .withMessage("closing_time is required")
      .bail()
      .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
      .withMessage("closing_time must use HH:mm format")
      .bail()
      .custom((closingTime, { req }) => {
        if (req.body.opening_time && closingTime <= req.body.opening_time) {
          throw new Error("closing_time must be later than opening_time")
        }
        return true
      }),

    body("working_days")
      .isArray({ min: 1 })
      .withMessage("working_days must contain at least one day"),
    body("working_days.*")
      .isString()
      .withMessage("working_days values must be text")
      .bail()
      .isIn([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ])
      .withMessage("working_days contains an invalid day"),
    body("working_days")
      .custom((days) => {
        if (!Array.isArray(days) || new Set(days).size !== days.length) {
          throw new Error("working_days cannot contain duplicate days")
        }
        return true
      }),
  ]
  return [...rules, checkExact(rules, { locations: ["body"] })]
}

shopValidation.createService = () => [
  body("name")
    .isString()
    .withMessage("service name must be text")
    .trim()
    .notEmpty()
    .withMessage("service name is required")
    .isLength({ max: 100 })
    .withMessage("service name must be 100 characters or fewer"),
  body("duration_minutes")
    .isInt({ min: 1 })
    .withMessage("duration must be a positive number of minutes")
    .toInt(),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("price must be zero or greater")
    .toFloat(),
]

shopValidation.serviceId = () => [
  param("serviceId")
    .isUUID("loose")
    .withMessage("service id must be a valid UUID"),
]

shopValidation.updateService = () => {
  const rules = [
    body("name")
      .optional()
      .isString()
      .withMessage("service name must be text")
      .trim()
      .notEmpty()
      .withMessage("service name cannot be empty")
      .isLength({ max: 100 })
      .withMessage("service name must be 100 characters or fewer"),
    body("duration_minutes")
      .optional()
      .isInt({ min: 1 })
      .withMessage("duration must be a positive number of minutes")
      .toInt(),
    body("price")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("price must be zero or greater")
      .toFloat(),
  ]

  return [...rules, checkExact(rules, { locations: ["body"] })]
}

shopValidation.deleteService = () => [
  checkExact([], { locations: ["body"] }),
]

//update shop information
shopValidation.updateShop = () => {
  const rules = [
    body("name")
      .optional()
      .isString()
      .withMessage("name must be text")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("name must be between 2 and 100 characters"),

    body("category_id")
      .optional()
      .isString()
      .withMessage("category_id must be text")
      .trim()
      .isUUID()
      .withMessage("category_id must be a valid UUID"),

    body("description")
      .optional({ nullable: true })
      .isString()
      .withMessage("description must be text")
      .trim()
      .isLength({ max: 500 })
      .withMessage("description must be under 500 characters"),

    body("location")
      .optional({ nullable: true })
      .isString()
      .withMessage("location must be text")
      .trim()
      .isLength({ max: 150 })
      .withMessage("location must be under 150 characters"),

    body("phone")
      .optional({ nullable: true })
      .isString()
      .withMessage("phone must be text")
      .trim()
      .matches(/^\+233[0-9]{9}$/)
      .withMessage(
        "phone must be a valid Ghana number in the format +233XXXXXXXXX",
      ),

    body("opening_time")
      .optional()
      .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
      .withMessage("opening_time must use HH:mm format"),

    body("closing_time")
      .optional()
      .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
      .withMessage("closing_time must use HH:mm format")
      .bail()
      .custom((closingTime, { req }) => {
        if (
          req.body.opening_time &&
          closingTime &&
          closingTime <= req.body.opening_time
        ) {
          throw new Error("closing_time must be later than opening_time")
        }
        return true
      }),

    body("working_days")
      .optional()
      .isArray({ min: 1 })
      .withMessage("working_days must contain at least one day"),
    body("working_days.*")
      .optional()
      .isString()
      .withMessage("working_days values must be text")
      .bail()
      .isIn([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ])
      .withMessage("working_days contains an invalid day"),
    body("working_days")
      .optional()
      .custom((days) => {
        if (!Array.isArray(days) || new Set(days).size !== days.length) {
          throw new Error("working_days cannot contain duplicate days")
        }
        return true
      }),
  ]
  return [...rules, checkExact(rules, { locations: ["body"] })]
}

shopValidation.shopId = () => [
  // PostgreSQL UUID columns may contain UUID-shaped values without RFC variant bits.
  param("id").isUUID("loose").withMessage("shop id must be a valid UUID"),
]

shopValidation.serviceShopId = () => [
  param("shopId")
    .isUUID("loose")
    .withMessage("shop id must be a valid UUID"),
]

shopValidation.bookingId = () => [
  param("bookingId")
    .isUUID("loose")
    .withMessage("booking id must be a valid UUID"),
]

shopValidation.updateBookingStatus = () => {
  const rules = [
    body("status")
      .isString()
      .withMessage("status must be text")
      .bail()
      .isIn(["pending", "confirmed", "completed", "cancelled"])
      .withMessage("status must be pending, confirmed, completed, or cancelled"),
  ]

  return [...rules, checkExact(rules, { locations: ["body"] })]
}

// Shared middleware — checks validation results and stops the request if any failed
function validate(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    // Do not reflect submitted values in the response.
    return res.status(400).json({
      errors: errors.array().map((error) => ({
        location: error.location || "body",
        field:
          error.path || (error.type === "unknown_fields" ? "body" : "request"),
        message:
          error.type === "unknown_fields"
            ? "Unexpected field in request body"
            : error.msg,
      })),
    })
  }
  next()
}

//export the validation functions and the shared validate middleware
module.exports = { ...shopValidation, validate }
