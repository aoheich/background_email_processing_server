import { randomUUID } from "crypto"
import { redisClient } from "../config/redis.js";

export const acquireLock = async (operationId: string) => {

    const randomId = randomUUID();
    const lock = `email-lock:${operationId}`;

    const result = await redisClient.set(lock, randomId, "EX", 30, "NX");

    if (result === "OK") {
        return { lockKey: lock, lockToken: randomId };
    }

    return null

}

export const renewLock = async (lockKey: string, lockToken: string) => {

    const script = `
    
        local redisLockToken = redis.call("get", KEYS[1])
        if redisLockToken == ARGV[1] 
        then 
        return redis.call("expire", KEYS[1], 30)
        end
        return 0
    `
    return await redisClient.eval(script, 1, lockKey, lockToken);
};

export const releaseLock = async (lockKey: string, lockToken: string) => {

    const script = `
    
        local redisLockToken = redis.call("get", KEYS[1])
        if redisLockToken == ARGV[1] 
        then 
        return redis.call("del", KEYS[1])
        end
        return 0
    `
    return await redisClient.eval(script, 1, lockKey, lockToken);
}
