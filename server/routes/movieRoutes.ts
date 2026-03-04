import express from "express";
import { 
  getMovies, 
  getMovieById, 
  createMovie, 
  updateMovie, 
  deleteMovie, 
  purchaseMovie, 
  subscribe 
} from "../controllers/movieController.ts";
import { authenticateToken, isAdmin } from "../middleware/auth.ts";

const router = express.Router();

router.get("/", getMovies);
router.get("/:id", authenticateToken, getMovieById);
router.post("/", authenticateToken, isAdmin, createMovie);
router.put("/:id", authenticateToken, isAdmin, updateMovie);
router.delete("/:id", authenticateToken, isAdmin, deleteMovie);
router.post("/:id/purchase", authenticateToken, purchaseMovie);
router.post("/subscribe", authenticateToken, subscribe);

export default router;
