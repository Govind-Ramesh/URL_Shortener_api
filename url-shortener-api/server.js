const fastify = require('fastify')({ logger: true })

const urlStore = new Map()
let idCounter = 1
const BASE62 = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

function encodeBase62(num) {
  let result = ""
  while (num > 0) {
    result = BASE62[num % 62] + result
    num = Math.floor(num / 62)
  }
  return result || "a"
}

// Create short URL
fastify.post('/api/urls', async (request, reply) => {
  const { longUrl } = request.body

  if (!longUrl) {
    return reply.code(400).send({ error: "longUrl is required" })
  }

  const id = idCounter++
  const code = encodeBase62(id)
  urlStore.set(code, longUrl)

  return reply.code(201).send({
    shortUrl: `http://localhost:3000/${code}`,
    code
  })
})

// Redirect
fastify.get('/:code', async (request, reply) => {
  const { code } = request.params
  const longUrl = urlStore.get(code)

  if (!longUrl) {
    return reply.code(404).send({ error: 'URL not found' })
  }

  reply
    .header('Location', longUrl)
    .code(302)
    .send()
})

//start server
const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()

