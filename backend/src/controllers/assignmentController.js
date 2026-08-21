import { supabase } from '../config/supabase.js'

// =========================
// GET ASSIGNMENTS
// =========================

export const getAssignments = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .order('due_date', {
        ascending: true,
      })

    if (error) {
      console.error(error)

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    res.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Failed to get assignments',
    })
  }
}

// =========================
// CREATE ASSIGNMENT
// =========================

export const createAssignment = async (req, res) => {
  try {
    const {
      title,
      subject,
      description,
      due_date,
      due_time,
      priority,
      status,
      user_id,
    } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required',
      })
    }

    const { data, error } = await supabase
      .from('assignments')
      .insert([
        {
          title,
          subject: subject || null,
          description: description || null,
          due_date: due_date || null,
          due_time: due_time || null,
          priority: priority || 'medium',
          status: status || 'pending',
          user_id: user_id || null,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error(error)

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    res.status(201).json({
      success: true,
      data,
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Failed to create assignment',
    })
  }
}

// =========================
// UPDATE ASSIGNMENT
// =========================

export const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params

    const updates = {
      ...req.body,
    }

    delete updates.id
    delete updates.created_at

    const { data, error } = await supabase
      .from('assignments')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error(error)

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    res.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Failed to update assignment',
    })
  }
}

// =========================
// DELETE ASSIGNMENT
// =========================

export const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params

    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', id)

    if (error) {
      console.error(error)

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    res.json({
      success: true,
      message: 'Assignment deleted',
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Failed to delete assignment',
    })
  }
}