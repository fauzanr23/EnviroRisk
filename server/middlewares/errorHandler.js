const errorHandler = (err, req, res, next) => {
    console.log(err);

    switch (err.name) {
        case "SequelizeValidationError":
        case "SequelizeUniqueConstraintError":
            if (err?.parent?.constraint === "unique_user_location_date") {
                return res.status(400).json({
                    message: "Dengue data for this date has already been inputted.",
                })
            }
            res.status(400).json({message: err.errors[0].message})
            break;
        case "BadRequest":
            res.status(400).json({message: err.message})
            break;
        case "JsonWebTokenError":
            res.status(401).json({message: "Invalid token"})
            break;
        case "Unauthorized":
            res.status(401).json({message: err.message})
            break;
        case "Forbidden":
            res.status(403).json({message: err.message})
            break;
        case "NotFound":
            res.status(404).json({message: err.message})
            break;
        default:
            res.status(500).json({message: "Internal server error"})
            break;
    }    
}

module.exports = errorHandler