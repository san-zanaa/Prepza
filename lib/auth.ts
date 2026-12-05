import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"

const DATABASE_NAME = "tools"

function createMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URL
  if (!uri) {
    throw new Error(
      "Missing required environment variable: MONGODB_URL. " +
        "Set MONGODB_URL, BETTER_AUTH_SECRET, and BETTER_AUTH_URL in your .env file."
    )
  }
  return new MongoClient(uri)
}


const globalForMongo = globalThis as unknown as {
  _prepzaMongoClient?: MongoClient
}
const client = globalForMongo._prepzaMongoClient ?? createMongoClient()
if (process.env.NODE_ENV !== "production") {
  globalForMongo._prepzaMongoClient = client
}

const db = client.db(DATABASE_NAME)


export const auth = betterAuth({
  appName: "Prepza",
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
})

export type Auth = typeof auth
