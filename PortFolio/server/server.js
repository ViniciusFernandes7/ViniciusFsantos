import express from 'express'
import activityRoutes from './routes/activityRoutes.js'

const app = express()
const PORT = 3001

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Iron Portfolio API' })
})

app.use('/api/activities', activityRoutes)

app.listen(PORT, () => {
  console.log(`Iron Portfolio API rodando em http://localhost:${PORT}`)
})
