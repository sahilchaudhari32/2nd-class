import mongoose from "mongoose";

let cachedClient = null;
let cachedDb = null;

// Connection state
export const connectDB = async () => {
  if (cachedClient && cachedDb) {
    return cachedDb;
  }

  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/2nd-class";

  try {
    const client = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    cachedClient = client;
    cachedDb = client.connection.db;
    console.log("MongoDB connected successfully");
    return cachedDb;
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
};

// Close connection
export const closeDB = async () => {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
    console.log("MongoDB connection closed");
  }
};

// Export model factory
export const createModel = (name, schema) => {
  // Use discriminator or check if model already exists
  try {
    return mongoose.model(name);
  } catch (error) {
    return mongoose.model(name, schema);
  }
};

// Close connection on process exit
process.on("SIGINT", async () => {
  await closeDB();
  process.exit(0);
});

// Export types
export const ObjectId = mongoose.Types.ObjectId;