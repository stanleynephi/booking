const supabase = require("../database/supabaseClient")
const createUserSupabaseClient = require("../database/supabaseUserClient")

//redirects users to the shops after route after login
function setPostLoginRedirect(req, res) {
  const currentURL = req.originalUrl
  const redirectURL = /^\/shops\/getshops?(?:[/?#]|$)/.test(currentURL)
    ? "/shops"
    : currentURL

  res.cookie("post-login-redirect", redirectURL, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 5 * 60 * 1000,
    path: "/",
  })
}

//check if the user has an active session before granting access to the desired route.
async function requireAuth(req, res, next) {
  console.log("Checking authentication function hit...")
  const token = req.cookies["sb-access-token"]

  //re-route to the home route if there is no token
  //later change the return data into  json so that the frontend can use the data being passed.
  if (!token) {
    setPostLoginRedirect(req, res)
    return res.status(401).json({
      error: "No session cookie found",
    })
  }

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    setPostLoginRedirect(req, res)
    return res.status(401).json({ error: "Invalid or expired session" })
  }

  req.owner = data.user
  req.supabase = createUserSupabaseClient(token)
  next()
}

//check for authorization.. does the account type grant permission to this route..
async function requireOwner(req, res, next) {
  const ownerId = req.owner?.id
  if (!ownerId) {
    return res.status(401).json({ error: "Owner ID not found in session" })
  }

  console.log("Owner ID from session:", ownerId)

  const { data: account, error: accountError } = await supabase
    .from("shop_owners")
    .select("role")
    .eq("id", ownerId)
    .maybeSingle()

  /**check the data returned from the database query for the shop owner role */
  console.log("Account data:", account)
  console.log("Account error:", accountError)
  if (accountError || !account) {
    return res.status(403).json({ error: "Access denied" })
  }

  if (account.role !== "owner") {
    return res.status(403).json({ error: "Access denied" })
  }

  next()
}

module.exports = { requireAuth, requireOwner }
