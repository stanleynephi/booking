//import the database client and pass user data to the database
const supabase = require("../database/supabaseClient")
const session = require("../process/session")
const createAuthClient = require("../utils/supabaseAuthClient")
const { createClient } = require("@supabase/supabase-js")
const { signup } = require("./ownerController")
require("dotenv").config()
//set up api call for google
// GET /api/auth/google
async function googleLogin(req, res) {
  console.log("========== GOOGLE LOGIN ==========")

  const authClient = createAuthClient(req, res)

  const { data, error } = await authClient.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.FRONTEND_URL}/api/auth/v1/callback`,
    },
  })

  if (error) {
    return res.status(400).json({
      error: error.message,
    })
  }

  res.redirect(data.url)
}

//api callback function
// GET /auth/v1/callback
async function oauthCallback(req, res) {
  //console log this to make sure that the callback controller has been hit
  console.log("=======CALL BACK CONTROLLER HAS BEEN HIT=======")
  const { code, state, sb_flow_id } = req.query

  // Do not log cookies: they contain authentication secrets.

  if (!code) {
    return res.status(400).json({
      error: "Missing auth code",
    })
  }

  const authClient = createAuthClient(req, res)

  if (!authClient) {
    return res.status(500).json({ error: "Failed to initialize auth client" })
  }

  const { data, error } = await authClient.auth.exchangeCodeForSession(code, {
    flowId: sb_flow_id,
  })

  if (error) {
    return res.status(400).json({
      error: error.message,
    })
  }

  //check if there are any session data being returned
  if (!data?.session || !data?.user) {
    return res
      .status(500)
      .json({ error: "Authentication succeeded but no session was returned" })
  }

  //else call the session function and then set the session cookie that is required
  session.setSessionCookies(res, data.session)

  //lookup owner in the database based on the id provided
  const { data: existing, error: ownerError } = await supabase
    .from("shop_owners")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle()

  if (ownerError) {
    return res.status(500).json({
      error: "Failed to check shop owner",
    })
  }

  //check if that user data exist before running this code to create a new user..
  if (!existing) {
    try {
      //handles the signup controller
      return await signup(data.user)
    } catch (error) {
      console.error(err)
      await authClient.auth.signOut()
      return res.json({
        message: "error with user signup process",
      })
    }
  }

  const redirectTarget = req.cookies["post-login-redirect"]
  res.clearCookie("post-login-redirect", { path: "/" })

  // Older sessions may have stored the shops API endpoint instead of the page URL.
  const normalizedRedirectTarget =
    typeof redirectTarget === "string" &&
    /^\/shops\/getshops?(?:[/?#]|$)/.test(redirectTarget)
      ? "/shops"
      : redirectTarget

  const safeRedirect =
    typeof normalizedRedirectTarget === "string" &&
    normalizedRedirectTarget.startsWith("/") &&
    !normalizedRedirectTarget.startsWith("//")
      ? normalizedRedirectTarget
      : "/"

  return res.redirect(`${process.env.FRONTEND_URL}${safeRedirect}`)
}
async function getSession(req, res) {
  res.set("Cache-Control", "no-store")
  const token = req.cookies?.["sb-access-token"]
  if (!token) return res.status(401).json({ authenticated: false })

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data?.user) {
    session.clearSessionCookies(res)
    return res.status(401).json({ authenticated: false })
  }

  return res.status(200).json({ authenticated: true })
}

async function logout(req, res) {
  const accessToken = req.cookies?.["sb-access-token"]
  const refreshToken = req.cookies?.["sb-refresh-token"]
  let logoutError = null

  if (accessToken && refreshToken) {
    try {
      const authClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      })
      const { error: sessionError } = await authClient.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      })
      if (sessionError) {
        logoutError = sessionError
      } else {
        const { error } = await authClient.auth.signOut({ scope: "local" })
        logoutError = error
      }
    } catch (error) {
      logoutError = error
    }
  }

  session.clearSessionCookies(res)
  res.set("Cache-Control", "no-store")
  if (logoutError) {
    return res.status(502).json({ error: "Could not revoke the authentication session" })
  }
  return res.status(204).end()
}
//export these to the route
module.exports = { googleLogin, oauthCallback, getSession, logout }
