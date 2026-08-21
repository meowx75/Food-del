import express from 'express'
import { supabase } from '../config/supabase.js'

const router = express.Router()

// ========================================
// REGISTER
// POST /api/auth/register
// ========================================

router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      })
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name?.trim() || '',
        },
      },
    })

    if (error) {
      console.error('Register error:', error)

      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: data.user,
        session: data.session,
      },
    })
  } catch (error) {
    console.error('Register error:', error)

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    })
  }
})

// ========================================
// LOGIN
// POST /api/auth/login
// ========================================

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

    if (error) {
      console.error('Login error:', error)

      return res.status(401).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: data.user,
        session: data.session,
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    })
  }
})

// ========================================
// CURRENT USER
// GET /api/auth/me
// ========================================

router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Authorization header is required',
      })
    }

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization format',
      })
    }

    const token = authHeader
      .replace('Bearer ', '')
      .trim()

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required',
      })
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token)

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: error?.message || 'Invalid token',
      })
    }

    return res.status(200).json({
      success: true,
      data: {
        user,
      },
    })
  } catch (error) {
    console.error('Get user error:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to get current user',
    })
  }
})

// ========================================
// LOGOUT
// POST /api/auth/logout
// ========================================

router.post('/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(200).json({
        success: true,
        message: 'Logout successful',
      })
    }

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization format',
      })
    }

    const token = authHeader
      .replace('Bearer ', '')
      .trim()

    if (!token) {
      return res.status(200).json({
        success: true,
        message: 'Logout successful',
      })
    }

    const {
      data: { user },
      error: getUserError,
    } = await supabase.auth.getUser(token)

    if (getUserError || !user) {
      return res.status(200).json({
        success: true,
        message: 'Logout successful',
      })
    }

    const { error } =
      await supabase.auth.admin.signOut(
        user.id,
        'global'
      )

    if (error) {
      console.error('Logout error:', error)

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    })
  } catch (error) {
    console.error('Logout error:', error)

    return res.status(500).json({
      success: false,
      message: 'Logout failed',
    })
  }
})
// ========================================
// UPDATE PROFILE
// PUT /api/auth/profile
// ========================================

router.put('/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization required',
      })
    }

    const token = authHeader
      .replace('Bearer ', '')
      .trim()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      })
    }

    const { name } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name is required',
      })
    }

    const {
      data,
      error,
    } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        user_metadata: {
          ...user.user_metadata,
          name: name.trim(),
        },
      }
    )

    if (error) {
      console.error(
        'Update profile error:',
        error
      )

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: data.user,
      },
    })
  } catch (error) {
    console.error(
      'Update profile error:',
      error
    )

    return res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    })
  }
})
// ========================================
// CHANGE PASSWORD
// PUT /api/auth/password
// ========================================

router.put('/password', async (req, res) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization required',
      })
    }

    const token = authHeader
      .replace('Bearer ', '')
      .trim()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      })
    }

    const { password } = req.body

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          'Password must be at least 6 characters',
      })
    }

    const {
      data,
      error,
    } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        password,
      }
    )

    if (error) {
      console.error(
        'Change password error:',
        error
      )

      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      data: {
        user: data.user,
      },
    })
  } catch (error) {
    console.error(
      'Change password error:',
      error
    )

    return res.status(500).json({
      success: false,
      message: 'Failed to change password',
    })
  }
})
// ========================================
// CHANGE PASSWORD
// PUT /api/auth/change-password
// ========================================

router.put('/change-password', async (req, res) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization required',
      })
    }

    const token = authHeader
      .replace('Bearer ', '')
      .trim()

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      })
    }

    // ========================================
    // GET CURRENT USER
    // ========================================

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session',
      })
    }

    // ========================================
    // GET PASSWORDS
    // ========================================

    const {
      currentPassword,
      newPassword,
    } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message:
          'Current password and new password are required',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          'New password must be at least 6 characters',
      })
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message:
          'New password must be different from current password',
      })
    }

    // ========================================
    // VERIFY OLD PASSWORD
    // ========================================

    const {
      error: passwordError,
    } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    })

    if (passwordError) {
      return res.status(401).json({
        success: false,
        message:
          'Current password is incorrect',
      })
    }

    // ========================================
    // UPDATE PASSWORD
    // ========================================

    const {
      data,
      error: updateError,
    } =
      await supabase.auth.admin.updateUserById(
        user.id,
        {
          password: newPassword,
        }
      )

    if (updateError) {
      console.error(
        'Change password error:',
        updateError
      )

      return res.status(500).json({
        success: false,
        message: updateError.message,
      })
    }

    return res.status(200).json({
      success: true,
      message:
        'Password changed successfully',
      data: {
        user: data.user,
      },
    })
  } catch (error) {
    console.error(
      'Change password error:',
      error
    )

    return res.status(500).json({
      success: false,
      message:
        'Failed to change password',
    })
  }
})
// ========================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// ========================================

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      })
    }

    const redirectTo =
      process.env.FRONTEND_URL
        ? `${process.env.FRONTEND_URL}/reset-password`
        : 'http://localhost:5173/reset-password'

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo,
        }
      )

    if (error) {
      console.error(
        'Forgot password error:',
        error
      )

      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      message:
        'Password reset email sent successfully',
    })
  } catch (error) {
    console.error(
      'Forgot password error:',
      error
    )

    return res.status(500).json({
      success: false,
      message:
        'Failed to send password reset email',
    })
  }
})
// ========================================
// RESET PASSWORD
// POST /api/auth/reset-password
// ========================================

router.post('/reset-password', async (req, res) => {
  try {
    const {
      accessToken,
      newPassword,
    } = req.body

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: 'Reset token is required',
      })
    }

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password is required',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          'Password must be at least 6 characters',
      })
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(
      accessToken
    )

    if (userError || !user) {
      return res.status(401).json({
        success: false,
        message:
          'Reset link is invalid or expired',
      })
    }

    const {
      data,
      error,
    } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        password: newPassword,
      }
    )

    if (error) {
      console.error(
        'Reset password error:',
        error
      )

      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(200).json({
      success: true,
      message:
        'Password reset successfully',
      data: {
        user: data.user,
      },
    })
  } catch (error) {
    console.error(
      'Reset password error:',
      error
    )

    return res.status(500).json({
      success: false,
      message:
        'Failed to reset password',
    })
  }
})
export default router

