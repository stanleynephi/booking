//this is the controller to handle the owner contents and information
/**handles getting shops belonging to the owner with the id provided from the session
 *get the user information in the database based on the id provided during the authentication
 */
const model = require("../model/ownermodel")
const createAuthClient = require("../utils/supabaseAuthClient")

async function logout(req, res) {
  const accessToken = req.cookies?.["sb-access-token"]
  const refreshToken = req.cookies?.["sb-refresh-token"]

  try {
    if (accessToken && refreshToken) {
      const authClient = createAuthClient(req, res)
      const { error: sessionError } = await authClient.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      })

      if (sessionError) throw sessionError

      const { error } = await authClient.auth.signOut()
      if (error) throw error
    }

    res.clearCookie("sb-access-token", { path: "/" })
    res.clearCookie("sb-refresh-token", { path: "/" })
    return res.status(200).json({ message: "Logged out successfully" })
  } catch {
    res.clearCookie("sb-access-token", { path: "/" })
    res.clearCookie("sb-refresh-token", { path: "/" })
    return res.status(500).json({ error: "Failed to revoke session" })
  }
}

//get user information based on the user id
async function getuserInformation(req, res) {
  try {
    //get user id from session
    const owner_id = req.owner?.id
    if (!owner_id) {
      throw new Error("no owner id provided for referencing")
    }
    const userdata = await model.userinformation(owner_id)
    //check if there is data returned and then process the data returned...
    if (!userdata || userdata.length === 0) {
      return res.status(404).json({ error: "No user found under provided id" })
    }
    res.json(userdata)
    return userdata
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve user informations",
    })
  }
}

//Update the owner's editable profile fields.
async function updateOwnerInformation(req, res) {
  const ownerId = req.owner?.id
  if (!ownerId) {
    return res.status(401).json({ error: "Authenticated owner not found" })
  }

  const updates = {}
  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, "name")) {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) {
      return res.status(400).json({ error: "Name must be a non-empty string" })
    }
    updates.name = req.body.name.trim()
  }

  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, "phone")) {
    if (req.body.phone !== null && typeof req.body.phone !== "string") {
      return res.status(400).json({ error: "Phone must be a string or null" })
    }
    updates.phone = req.body.phone?.trim() || null
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: "Provide a name or phone to update" })
  }

  try {
    const updatedOwner = await model.updateOwnerInformation(ownerId, updates)
    if (!updatedOwner) {
      return res.status(404).json({ error: "No user found under provided id" })
    }
    return res.status(200).json(updatedOwner)
  } catch (error) {
    return res.status(500).json({ error: "Failed to update owner profile" })
  }
}

async function deleteUser(req, res) {
  try {
    //get the user id from the session
    const owner_id = req.owner?.id
    if (!owner_id) {
      throw new Error("no user id provided for referencing")
    }

    //delete the user data first and then delete the oauth user
    const deleteUserInformation = await model.deleteclient(owner_id)
    const deleteoauth = await model.authdeletion(owner_id)

    res.clearCookie("sb-access-token")
    res.clearCookie("sb-refresh-token")

    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

/**sign up new users, basically check the database with to see if there is an existing
 * data about the user [existing email] if there is return an error to the user that there is an existing email
 */
async function signup(user) {
  //model to insert new user data during user signups
  return await model.newUser({
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.email,
  })
}

module.exports = {
  logout,
  getuserInformation,
  updateOwnerInformation,
  deleteUser,
  signup,
}
