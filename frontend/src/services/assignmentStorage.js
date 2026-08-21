const STORAGE_KEY = 'studymate_assignments'

export const getAssignments = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)

    if (!data) {
      return []
    }

    const parsedData = JSON.parse(data)

    if (!Array.isArray(parsedData)) {
      return []
    }

    return parsedData
  } catch (error) {
    console.error(
      'Failed to load assignments:',
      error
    )

    return []
  }
}

export const saveAssignments = (assignments) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(assignments)
    )

    window.dispatchEvent(
      new Event('assignmentsUpdated')
    )
  } catch (error) {
    console.error(
      'Failed to save assignments:',
      error
    )
  }
}

export const addAssignment = (assignment) => {
  const assignments = getAssignments()

  const newAssignment = {
    ...assignment,
    id: Date.now(),
  }

  const updatedAssignments = [
    ...assignments,
    newAssignment,
  ]

  saveAssignments(updatedAssignments)

  return newAssignment
}

export const deleteAssignment = (id) => {
  const assignments = getAssignments()

  const updatedAssignments =
    assignments.filter(
      (item) => item.id !== id
    )

  saveAssignments(updatedAssignments)
}

export const updateAssignment = (
  id,
  updates
) => {
  const assignments = getAssignments()

  const updatedAssignments =
    assignments.map((item) =>
      item.id === id
        ? {
            ...item,
            ...updates,
          }
        : item
    )

  saveAssignments(updatedAssignments)
}