import redisClient from "./RedisClient.js";


export async function deleteByPattern(pattern) {
    let cursor = "0";

    do {
        const { cursor: nextCursor, keys } = await redisClient.scan(cursor, {
            MATCH: pattern,
            COUNT: 100
        });

        cursor = nextCursor;

        if (keys.length > 0) {
            await redisClient.del(keys);
        }
    } while (cursor !== "0");
}
