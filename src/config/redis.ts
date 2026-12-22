import "dotenv/config"
import {Redis} from "ioredis";
import handleRedisErrors from "../utils/redisErrorHandler.js";


export const workerRedisConnection = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null,
};

export const producerRedisConnection = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: 0,
};


export const redisClient = new Redis(producerRedisConnection);


handleRedisErrors(redisClient, "Redis Client Connection");
