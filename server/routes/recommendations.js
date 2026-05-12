const RecommendationController = require("../controllers/recController");
const router = require("express").Router();

router.get("/dengue", RecommendationController.getDengueRecommendations);
router.get("/latest", RecommendationController.getLatestRecommendations)
router.post("/generate", RecommendationController.postRiskRec)
router.delete("/:id/delete",RecommendationController.deleteDengueRecommendation)


module.exports = router;
