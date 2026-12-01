const supabase = require("../database/supabaseClient")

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

async function requireAuth(req, res, next) {
  const token = req.cookies["sb-access-token"]

  //re-route to the home route if there is no token
  //later change the return data into  json so that the frontend can use the data being passed.
  if (!token) {
    setPostLoginRedirect(req, res)
    return res.status(402).json({
      error: "No session cookie found",
    })
  }

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    setPostLoginRedirect(req, res)
    return res.status(401).json({ error: "Invalid or expired session" })
  }

  req.owner = data.user
  next()
}
module.exports = { requireAuth }
