const {fetchAndStore} = require("../services/IQAirservices")
const {generateAqiRec} = require("../services/recommendationsServices")
const {Location, User} = require("../models")
class HomeController {
    static async getHome(req, res, next) {
        try {
            //ambil data AQI dan cuaca terbaru, recommendation AQI (otomatis) dari services
            const userId = req.user.id
            const user = await User.findByPk(userId)
            if(!user){
                throw {name: "NotFound", message: "User not found"}
            }
            const locations = await Location.findByPk(user.LocationId)
            if(!locations){
                throw {name: "NotFound", message: "Location not found"}
            }
            const envData = await fetchAndStore(locations.city, locations.state, locations.id)
            const climateData = Array.isArray(envData) ? envData[0] : envData
            
            const recommendation = await generateAqiRec(climateData, locations)

            res.status(200).json({
                user: {
                    firstName: user.firstName,
                    lastName: user.lastName,
                },
                locations,
                envData,
                recommendation,
                meta: {
                    recommendationCached: Boolean(recommendation?.cached),
                }
            })
        } catch (error) {
            next(error)
        }
    }
}

module.exports = HomeController