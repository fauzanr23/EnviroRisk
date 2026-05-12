const router = require("express").Router()
const HomeController = require("../controllers/homeController")
const authentication = require("../middlewares/authentication")
const authRoutes = require("./auth")
const userRoutes = require("./users")
const dengueRoutes = require("./dengues")
const recommendationRoutes = require("./recommendations")
const LocationController = require("../controllers/locationController")

router.use("/", authRoutes)

router.use("/locations", LocationController.getLocations)

router.use(authentication)

router.use("/home", HomeController.getHome)

router.use("/profile", userRoutes)

router.use("/recommendations", recommendationRoutes)

router.use("/dengue", dengueRoutes)


module.exports = router