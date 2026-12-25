import express from "express";
import {
  createItem,
  getItems,
  getMyItems,
  getItemById,
  updateItem,
  deleteItem,
} from "../controllers/itemController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", protect, getItems);
router.post("/", protect, upload.single("image"), createItem);

// "/my" must stay above "/:id", otherwise Express treats "my" as an id
router.get("/my", protect, getMyItems);

router.get("/:id", protect, getItemById);
router.put("/:id", protect, upload.single("image"), updateItem);
router.delete("/:id", protect, deleteItem);

export default router;