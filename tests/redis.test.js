describe("Redis client configuration", () => {
  const originalRedisUrl = process.env.REDIS_URL

  afterEach(() => {
    jest.resetModules()
    jest.clearAllMocks()
    if (originalRedisUrl === undefined) {
      delete process.env.REDIS_URL
    } else {
      process.env.REDIS_URL = originalRedisUrl
    }
  })

  it("creates an ioredis client from a Redis URL", () => {
    const Redis = jest.fn()
    jest.doMock("ioredis", () => ({ Redis }))
    process.env.REDIS_URL = "rediss://default:secret@example.com:6379"

    require("../redis")

    expect(Redis).toHaveBeenCalledWith(process.env.REDIS_URL)
  })

  it("rejects a missing Redis URL", () => {
    jest.doMock("ioredis", () => ({ Redis: jest.fn() }))
    delete process.env.REDIS_URL

    expect(() => require("../redis")).toThrow(
      "REDIS_URL must be set to an ioredis connection URL",
    )
  })

  it("rejects non-Redis URLs", () => {
    jest.doMock("ioredis", () => ({ Redis: jest.fn() }))
    process.env.REDIS_URL = "https://example.com"

    expect(() => require("../redis")).toThrow(
      "REDIS_URL must use the redis:// or rediss:// protocol",
    )
  })
})
