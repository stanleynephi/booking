//create database connection and query database query..
/**get user information based on id. this will get the user information from the user table in the database */
const supabaseAdmin = require("../database/supabaseAdmin")
const supabase = require("../database/supabaseClient")
const clientmodel = {}

//get the user infomation based on the owner id
clientmodel.userinformation = async function (id) {
  try {
    //select every information from the database where the owner_id == id provided
    const { data, error } = await supabase
      .from("shop_owners")
      .select("*")
      .eq("id", id)

    if (error)
      throw new Error(
        `Failed to retrieve user data from the database: ${error.message}`,
      )

    //if there are no data or information return nothing
    if (!data || data.length === 0) {
      return []
    }
    return data
  } catch (error) {
    throw new Error(error)
  }
}

//Update an owner's profile, always scoped to the owner ID from the session.
clientmodel.updateOwnerInformation = async function (id, updates) {
  const { data, error } = await supabase
    .from("shop_owners")
    .update(updates)
    .eq("id", id)
    .select("id, email, name, phone, role, created_at")
    .maybeSingle()

  if (error) {
    throw new Error(`Failed to update owner profile: ${error.message}`)
  }
  return data
}

//insert new user to the database model function
clientmodel.newUser = async function ({ id, email, name, role = "owner" }) {
  const { data, error } = await supabase
    .from("shop_owners")
    .insert({ id, email, name, role })
    .select()
    .single()

  if (error) throw new Error(`Failed to create shop owner: ${error.message}`)
  return data
}

//delete users from database function
clientmodel.deleteclient = async function (id) {
  //delete all shops in the database where the id is equal to the user id provided
  const { error } = await supabase.from("shop_owners").delete().eq("id", id)

  if (error)
    throw new Error(
      `Failed to delete user data from the database: ${error.message}`,
    )

  return true
}

//delete user oauth data from the database
clientmodel.authdeletion = async function (id) {
  //delete the authentication information from the database
  const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id)

  if (authError)
    throw new Error(
      `Failed to delete user data from the database: ${authError.message}`,
    )

  return true
}

module.exports = clientmodel
