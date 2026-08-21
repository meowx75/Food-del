import { supabase } from "../config/supabase.js";

/*
  GET ALL ASSIGNMENTS
*/
export async function getAssignments() {
  const { data, error } = await supabase
    .from("assignments")
    .select("*")
    .order("due_date", {
      ascending: true,
    });

  if (error) {
    throw error;
  }

  return data;
}


/*
  GET ASSIGNMENT BY ID
*/
export async function getAssignmentById(id) {
  const { data, error } = await supabase
    .from("assignments")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
}


/*
  CREATE ASSIGNMENT
*/
export async function createAssignment(
  assignment
) {
  const { data, error } = await supabase
    .from("assignments")
    .insert([assignment])
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}


/*
  UPDATE ASSIGNMENT
*/
export async function updateAssignment(
  id,
  assignment
) {
  const { data, error } = await supabase
    .from("assignments")
    .update(assignment)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}


/*
  DELETE ASSIGNMENT
*/
export async function deleteAssignment(id) {
  const { data, error } = await supabase
    .from("assignments")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    throw error;
  }

  return data;
}