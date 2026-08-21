import express from 'express'

import {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from '../controllers/assignmentController.js'

import { authMiddleware } from '../middleware/authMiddleware.js'

const router = express.Router()

// =========================
// AUTHENTICATED ASSIGNMENT API
// =========================

router.get(
  '/',
  authMiddleware,
  getAssignments
)

router.post(
  '/',
  authMiddleware,
  createAssignment
)

router.put(
  '/:id',
  authMiddleware,
  updateAssignment
)

router.delete(
  '/:id',
  authMiddleware,
  deleteAssignment
)

export default router