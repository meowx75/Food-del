import { supabase } from '../config/supabase.js'

// =========================
// GET ALL SCHEDULE
// =========================

export const getSchedules = async () => {
  const { data, error } = await supabase
    .from('schedule')
    .select('*')
    .order('id', { ascending: true })

  if (error) {
    throw error
  }

  return data
}

// =========================
// GET SCHEDULE BY ID
// =========================

export const getScheduleById = async (id) => {
  const { data, error } = await supabase
    .from('schedule')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw error
  }

  return data
}

// =========================
// CREATE SCHEDULE
// =========================

export const createSchedule = async (schedule) => {
  const {
    user_id,
    day,
    time,
    subject,
    teacher,
    room,
    color,
  } = schedule

  const { data, error } = await supabase
    .from('schedule')
    .insert([
      {
        user_id: user_id || null,
        day,
        time,
        subject,
        teacher: teacher || null,
        room: room || null,
        color: color || null,
      },
    ])
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}
// =========================================
// UPDATE SCHEDULE
// =========================================

export const updateSchedule = async (id, data) => {
  const { data: updatedSchedule, error } =
    await supabase
      .from('schedule')
      .update({
        day: data.day,
        time: data.time,
        subject: data.subject,
        teacher: data.teacher,
        room: data.room,
        color: data.color,
      })
      .eq('id', id)
      .select()
      .single()

  if (error) {
    throw error
  }

  return updatedSchedule
}

// =========================================
// DELETE SCHEDULE
// =========================================

export const deleteSchedule = async (id) => {
  const { error } =
    await supabase
      .from('schedule')
      .delete()
      .eq('id', id)

  if (error) {
    throw error
  }

  return true
}
