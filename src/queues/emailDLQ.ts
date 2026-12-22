import { Queue } from "bullmq";
import { producerRedisConnection} from "../config/redis.js";
import handleRedisErrors from "../utils/redisErrorHandler.js";

const emailDLQ = new Queue("emailDLQ", {
    connection:  producerRedisConnection
});

handleRedisErrors(emailDLQ, "Email DLQ Connection");

export default emailDLQ;