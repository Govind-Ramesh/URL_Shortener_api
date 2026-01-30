const fastify = require('fastify')({ logger: true, trustProxy: true })
const pool = require('./db')


const BASE62 = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

function encodeBase62(num) {
  let result = ""
  while (num > 0) {
    result = BASE62[num % 62] + result
    num = Math.floor(num / 62)
  }
  return result || "a"
}
// Enable CORS
fastify.register(require('@fastify/cors'), {
  origin: '*'
})

// Health
fastify.get('/health', async () => {
  return { status: 'OK' }
})

// Create short URL
fastify.post('/api/urls',  {
  schema: {
    body: {
      type: 'object',
      required: ['longUrl'],
      properties: {
        longUrl: {
          type: 'string',
          format: 'uri'
        }
      }
    }
  }
},async (request, reply) => {
  try {
    const { longUrl } = request.body

    if (!longUrl) {
      return reply.code(400).send({ error: 'longUrl is required' })
    }

    if (!isValidHttpUrl(longUrl)) {
    return reply.code(400).send({ error: 'Invalid URL. Only http/https allowed.' })
  }

    // Check if long URL already exists
    const existing = await pool.query(
      'SELECT code FROM urls WHERE long_url = $1 AND code IS NOT NULL',
      [longUrl]
    )

    if (existing.rowCount > 0) {
      const code = existing.rows[0].code
      return reply.send({
        shortUrl: `${request.protocol}://${request.hostname}/${code}`,
        code,
        existing: true
      })
    }

    const insertResult = await pool.query(
      'INSERT INTO urls (long_url) VALUES ($1) RETURNING id',
      [longUrl]
    )

    const id = insertResult.rows[0].id
    const code = encodeBase62(id)

    await pool.query(
      'UPDATE urls SET code = $1 WHERE id = $2',
      [code, id]
    )

    return reply.code(201).send({
      shortUrl: `${request.protocol}://${request.hostname}/${code}`,
      code,
      existing: false
    })
  } catch (err) {
    request.log.error(err)
    return reply.code(500).send({ error: 'Internal Server Error' })
  }
})

// Redirect
fastify.get('/:code', async (request, reply) => {
  const { code } = request.params

  const result = await pool.query(
    'SELECT long_url FROM urls WHERE code = $1',
    [code]
  )

  if (result.rowCount === 0) {
    return reply.code(404).send({ error: 'URL not found' })
  }

  const longUrl = result.rows[0].long_url

  reply
    .header('Location', longUrl)
    .code(302)
    .send()
})

function isValidHttpUrl(url) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const PORT = process.env.PORT || 3000

fastify.listen({ port: PORT, host: '0.0.0.0' })
