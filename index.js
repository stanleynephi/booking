//set up the application index page
require("dotenv").config()

const express = require("express")
const app = express()
const cors = require("cors")
const port = process.env.PORT
const cookieParser = require("cookie-parser")
const authenticate = require("./utils/middleware")

//import the router and then test it
const shoproutes = require("./routes/shoproutes")
const serviceRoutes = require("./routes/serviceRoutes")
const loginroutes = require("./routes/authRoutes")
const ownerroutes = require("./routes/ownerRoutes")
const serviceroutes = require("./routes/serviceRoutes")

app.use(express.json())
// // Parse HTML form submissions
app.use(express.urlencoded({ extended: true }))

app.use(cookieParser())

app.use(cors())

//start the application home page...
app.get("/", async (req, res) => {
  res.send("This is the backend service for booking")
})

//start the first application routes to the shops
app.use("/auth/", loginroutes)
app.use(
  "/shops",
  authenticate.requireAuth,
  authenticate.requireOwner,
  shoproutes,
  serviceRoutes,
)
app.use(
  "/service",
  authenticate.requireAuth,
  authenticate.requireOwner,
  serviceroutes,
)

app.use("/owner", authenticate.requireAuth, ownerroutes)

app.listen(port, () => {
  console.log(`Application is running on Port, ${port}`)
})
