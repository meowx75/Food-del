import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

router.get("/supabase", async (req, res) => {
  try {
    const { data, error } =
      await supabase
        .from("assignments")
        .select("*")
        .limit(5);

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    res.json({
      success: true,
      message: "Supabase connection successful",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

export default router;