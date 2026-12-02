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
