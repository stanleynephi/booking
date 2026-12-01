// create and handle sessions for user logins and logouts

function setSessionCookies(res, session) {
  const secure = process.env.NODE_ENV === "production"
  res.cookie("sb-access-token", session.access_token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    maxAge: 60 * 60 * 1000,
    path: "/",
  })

  res.cookie("sb-refresh-token", session.refresh_token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  })
}

function clearSessionCookies(res) {
  const secure = process.env.NODE_ENV === "production"
  const options = { httpOnly: true, secure, sameSite: "strict", path: "/" }
  res.clearCookie("sb-access-token", options)
  res.clearCookie("sb-refresh-token", options)
}

module.exports = { setSessionCookies, clearSessionCookies }