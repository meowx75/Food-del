import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import assignmentRoutes from './routes/assignmentRoutes.js'
import scheduleRoutes from './routes/scheduleRoutes.js'
import authRoutes from './routes/authRoutes.js'

const app = express()

const PORT = process.env.PORT || 5000

// =========================
// Middleware
// =========================

app.use(
  cors({
    origin: true,
  })
)

app.use(express.json())

// =========================
// Root
// =========================

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'StudyMate Backend is running',
  })
})

// =========================
// Health
// =========================

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
  })
})

// =========================
// Assignment API
// =========================

app.use(
  '/api/assignments',
  assignmentRoutes
)
// =========================
// Schedule API
// =========================
app.use(
  '/api/schedule',
  scheduleRoutes
)

// =========================
// Auth API
// =========================

app.use(
  '/api/auth',
  authRoutes
)

// =========================
// 404
// =========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  })
})

// =========================
// Start
// =========================

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `Backend running on port ${PORT}`
  )
})