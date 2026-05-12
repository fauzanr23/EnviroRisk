const UserController = require("../controllers/userController");
const router = require("express").Router();

router.get("/", UserController.getProfile );
router.put("/", UserController.putProfile);
router.patch("/set-location", UserController.patchLocation);

module.exports = router;
