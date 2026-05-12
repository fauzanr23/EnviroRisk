const {Location} = require("../models")
class LocationController {
    static async getLocations (req,res, next) {
        try {
            const locations = await Location.findAll()
            res.status(200).json(locations)
        } catch (error) {
           next(error) 
        }
    }
}

module.exports =LocationController