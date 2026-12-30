import { sql } from "drizzle-orm"

/** The calendar day in Bangladesh, whatever the time zone of the database. */
export const todayDhaka = sql`(now() at time zone 'Asia/Dhaka')::date`
