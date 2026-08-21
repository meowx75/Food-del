import { supabase } from '../config/supabase.js'

export const authMiddleware = async (
  req,
  res,
  next
) => {
  try {
    const authHeader =
      req.headers.authorization

    if (
      !authHeader ||
      !authHeader.startsWith('Bearer ')
    ) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      })
    }

    const token =
      authHeader.substring(7).trim()

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is missing',
      })
    }

    const {
      data,
      error,
    } = await supabase.auth.getUser(token)

    if (
      error ||
      !data?.user
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      })
    }

    req.user = data.user

    next()
  } catch (error) {
    console.error(
      'Authentication middleware error:',
      error
    )

    return res.status(401).json({
      success: false,
      message: 'Authentication failed',
    })
  }
}
