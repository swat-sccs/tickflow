import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'


// pg waits forever by default, so a frozen database would hang every request.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5_000,
  query_timeout: 10_000,
})
const adapter = new PrismaPg(pool)
export const prisma = new PrismaClient({ adapter })

