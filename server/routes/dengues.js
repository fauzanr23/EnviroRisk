const DengueController = require("../controllers/dengueController");
const router = require("express").Router();

router.get("/", DengueController.getDengue);
router.post("/", DengueController.postDengue);
router.put("/:id", DengueController.putDengue);
router.delete("/:id", DengueController.deleteDengue);

module.exports = router;
