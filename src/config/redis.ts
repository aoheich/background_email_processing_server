import "dotenv/config"
import {Redis} from "ioredis";

export const workerRedisConnection = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null,
};

export const producerRedisConnection = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: 1,
};


export const redisClient = new Redis(producerRedisConnection);

redisClient.on("error", (error) => {
    console.error("Redis client error:", error);
});