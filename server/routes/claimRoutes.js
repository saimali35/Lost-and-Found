import express from "express";
import {
  createClaim,
  getMyClaims,
  getClaimsForItem,
  updateClaimStatus,
} from "../controllers/claimController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createClaim);

// "/my" and "/item/:itemId" are fixed paths, so they stay above "/:id"
router.get("/my", protect, getMyClaims);
router.get("/item/:itemId", protect, getClaimsForItem);

router.patch("/:id", protect, updateClaimStatus);

export default router;