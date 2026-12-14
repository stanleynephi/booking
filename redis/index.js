//redis connection setup
const { Redis } = require("ioredis")

const redisUrl = process.env.REDIS_URL
if (!redisUrl) {
  throw new Error("REDIS_URL must be set to an ioredis connection URL")
}

let parsedRedisUrl
try {
  parsedRedisUrl = new URL(redisUrl)
} catch {
  throw new Error("REDIS_URL must be a valid redis:// or rediss:// URL")
}

if (
  parsedRedisUrl.protocol !== "redis:" &&
  parsedRedisUrl.protocol !== "rediss:"
) {
  throw new Error("REDIS_URL must use the redis:// or rediss:// protocol")
}

const redis = new Redis(redisUrl)

//export the redis connection to be used in other files such as the shop controller and the shop model for caching purposes
module.exports = redis
