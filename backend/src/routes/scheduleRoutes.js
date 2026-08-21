import express from 'express'

import {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from '../services/scheduleService.js'

const router = express.Router()

// =========================
// GET ALL
// =========================

router.get('/', async (req, res) => {
  try {
    const data = await getSchedules()

    res.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error(
      'GET schedules error:',
      error
    )

    res.status(500).json({
      success: false,
      message: 'Failed to load schedules',
      error: error.message,
    })
  }
})

// =========================
// GET BY ID
// =========================

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    const data =
      await getScheduleById(id)

    res.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error(
      'GET schedule error:',
      error
    )

    res.status(404).json({
      success: false,
      message: 'Schedule not found',
    })
  }
})

// =========================
// CREATE
// =========================

router.post('/', async (req, res) => {
  try {
    const {
      day,
      time,
      subject,
    } = req.body

    if (
      !day ||
      !time ||
      !subject
    ) {
      return res.status(400).json({
        success: false,
        message:
          'day, time and subject are required',
      })
    }

    const data =
      await createSchedule(req.body)

    res.status(201).json({
      success: true,
      message:
        'Schedule created successfully',
      data,
    })
  } catch (error) {
    console.error(
      'POST schedule error:',
      error
    )

    res.status(500).json({
      success: false,
      message:
        'Failed to create schedule',
      error: error.message,
    })
  }
})

// =========================================
// UPDATE SCHEDULE
// =========================================

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const updatedSchedule =
      await updateSchedule(id, req.body)

    res.json({
      success: true,
      message: 'Schedule updated successfully',
      data: updatedSchedule,
    })
  } catch (error) {
    console.error(
      'Update schedule error:',
      error
    )

    res.status(500).json({
      success: false,
      message: 'Failed to update schedule',
      error: error.message,
    })
  }
})

// =========================================
// DELETE SCHEDULE
// =========================================

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params

    await deleteSchedule(id)

    res.json({
      success: true,
      message: 'Schedule deleted successfully',
    })
  } catch (error) {
    console.error(
      'Delete schedule error:',
      error
    )

    res.status(500).json({
      success: false,
      message: 'Failed to delete schedule',
      error: error.message,
    })
  }
})

export default router