//controller to estabalish database connection and send data to and from the database
// const database = require("../database/supabaseClient")
const model = require("../model/shopmodel")

//function to get shops category from the database
async function shopCategories(req, res) {
  try {
    const categories = await model.shopCategories()
    return res.json(categories)
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve shop categories",
    })
  }
}

//get the shop data based on the ownerid controller
async function getShopByOwnerID(req, res) {
  //try catch error handler
  try {
    //get the owner id from the session
    const owner_id = req.owner.id
    //passs this to the model allowing the database be queried based on the ownerid
    const shop = await model.getshopbyOwner_ID(owner_id)
    //condition to check of there is a shop or not.. if there is a shop returned process it in a json
    if (!shop || shop.length === 0)
      return res.status(404).json({ error: "Shop not found" })
    //return the data in a json format
    res.json(shop)
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve shop informations",
    })
  }
}

//controller to add new shop data to the database
async function addNewShop(req, res) {
  //try catch error handler
  try {
    //get the owners id to be passed
    const owner_id = req.owner.id
    //get the infromation to be passed from the forms
    const {
      name,
      category_id,
      description,
      location,
      phone,
      opening_time,
      closing_time,
      working_days,
    } = req.body
    //put it together and then compile it to the shopData
    const shopData = {
      owner_id,
      name,
      category_id,
      description,
      location,
      phone,
      opening_time,
      closing_time,
      working_days,
    }
    //send data to the database to be processed.
    const shop = await model.addnewshop(shopData)
    //return the newly created shop data in a json format
    res.status(201).json(shop)
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add new shop",
    })
  }
}

//Update an owned shop. The owner ID always comes from the authenticated session.
async function updateShop(req, res) {
  try {
    const ownerID = req.owner.id
    const { id } = req.params
    const editableFields = [
      "name",
      "category_id",
      "description",
      "location",
      "phone",
      "opening_time",
      "closing_time",
      "working_days",
    ]
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {}
    const shopData = Object.fromEntries(
      editableFields
        .filter((field) => Object.hasOwn(body, field))
        .map((field) => [field, body[field]]),
    )

    if (Object.keys(shopData).length === 0) {
      return res.status(400).json({
        error: "Provide at least one shop field to update",
      })
    }

    const updated = await model.updateShop(id, ownerID, shopData)
    if (!updated) {
      return res
        .status(404)
        .json({ error: "Shop not found or not owned by you" })
    }

    return res.status(200).json(updated)
  } catch (error) {
    console.error("Failed to update shop:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to update shop",
    })
  }
}

//delete shop based on the shop id
async function deleteShop(req, res) {
  try {
    //get the shop id from the route
    const owner_id = req.owner.id
    const { id } = req.params
    //pass the shop id to the model
    const deleted = await model.deleteShop(id, owner_id)
    //check for deleted shops
    if (!deleted) {
      return res
        .status(404)
        .json({ error: "Shop not found or not owned by you" })
    }

    res.status(204).send()
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete shop",
    })
  }
}

module.exports = {
  getShopByOwnerID,
  deleteShop,
  updateShop,
  addNewShop,
  shopCategories,
}
