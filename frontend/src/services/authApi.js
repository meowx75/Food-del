const API_URL = import.meta.env.VITE_API_URL

if (!API_URL) {
  throw new Error('VITE_API_URL is missing')
}

// ========================================
// GET SESSION
// ========================================

export function getStoredSession() {
  try {
    const session = localStorage.getItem(
      'studymate_session'
    )

    if (!session) {
      return null
    }

    return JSON.parse(session)
  } catch (error) {
    console.error(
      'Failed to read stored session:',
      error
    )

    return null
  }
}

// ========================================
// GET USER
// ========================================

export function getStoredUser() {
  try {
    const user = localStorage.getItem(
      'studymate_user'
    )

    if (!user) {
      return null
    }

    return JSON.parse(user)
  } catch (error) {
    console.error(
      'Failed to read stored user:',
      error
    )

    return null
  }
}

// ========================================
// REQUEST
// ========================================

async function request(
  endpoint,
  options = {}
) {
  const session =
    getStoredSession()

  const accessToken =
    session?.access_token

  const response =
    await fetch(
      `${API_URL}${endpoint}`,
      {
        ...options,

        headers: {
          'Content-Type':
            'application/json',

          ...(accessToken
            ? {
                Authorization:
                  `Bearer ${accessToken}`,
              }
            : {}),

          ...(options.headers || {}),
        },
      }
    )

  let result

  try {
    result =
      await response.json()
  } catch {
    throw new Error(
      `Server returned invalid response (${response.status})`
    )
  }

  if (
    !response.ok ||
    !result.success
  ) {
    throw new Error(
      result.message ||
        `Request failed (${response.status})`
    )
  }

  return result
}

// ========================================
// REGISTER
// ========================================

export async function registerUser({
  email,
  password,
  name,
}) {
  return request(
    '/api/auth/register',
    {
      method: 'POST',

      body: JSON.stringify({
        email,
        password,
        name,
      }),
    }
  )
}

// ========================================
// LOGIN
// ========================================

export async function loginUser({
  email,
  password,
}) {
  return request(
    '/api/auth/login',
    {
      method: 'POST',

      body: JSON.stringify({
        email,
        password,
      }),
    }
  )
}

// ========================================
// GET CURRENT USER
// ========================================

export async function getCurrentUser() {
  return request(
    '/api/auth/me'
  )
}

// ========================================
// UPDATE PROFILE
// ========================================

export async function updateProfile({
  name,
}) {
  const session =
    localStorage.getItem(
      'studymate_session'
    )

  if (!session) {
    throw new Error(
      'No active session'
    )
  }

  const parsedSession =
    JSON.parse(session)

  const accessToken =
    parsedSession.access_token

  if (!accessToken) {
    throw new Error(
      'Access token is missing'
    )
  }

  return request(
    '/api/auth/profile',
    {
      method: 'PUT',

      headers: {
        Authorization:
          `Bearer ${accessToken}`,
      },

      body: JSON.stringify({
        name,
      }),
    }
  )
}

// ========================================
// LOGOUT
// ========================================

export async function logoutUser() {
  return request(
    '/api/auth/logout',
    {
      method: 'POST',
    }
  )
}

// ========================================
// FORGOT PASSWORD
// ========================================

export async function forgotPassword({
  email,
}) {
  return request(
    '/api/auth/forgot-password',
    {
      method: 'POST',

      body: JSON.stringify({
        email,
      }),
    }
  )
}

// ========================================
// RESET PASSWORD
// ========================================

export async function resetPassword({
  accessToken,
  newPassword,
}) {
  if (!accessToken) {
    throw new Error(
      'Reset token is missing.'
    )
  }

  return request(
    '/api/auth/reset-password',
    {
      method: 'POST',

      body: JSON.stringify({
        accessToken,
        newPassword,
      }),
    }
  )
}

// ========================================
// CHANGE PASSWORD
// ========================================

export async function changePassword({
  currentPassword,
  newPassword,
}) {
  const session =
    getStoredSession()

  const accessToken =
    session?.access_token

  if (!accessToken) {
    throw new Error(
      'Session expired. Please login again.'
    )
  }

  return request(
    '/api/auth/change-password',
    {
      method: 'PUT',

      headers: {
        Authorization:
          `Bearer ${accessToken}`,
      },

      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    }
  )
}
// ========================================
// CLEAR AUTH STORAGE
// ========================================

export function clearAuthStorage() {
  localStorage.removeItem('studymate_session')
  localStorage.removeItem('studymate_user')
}