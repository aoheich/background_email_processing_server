import { Queue } from "bullmq";
import { producerRedisConnection } from "../config/redis.js";

const emailDLQ = new Queue("emailDLQ", {
    connection:  producerRedisConnection
});

export default emailDLQ;