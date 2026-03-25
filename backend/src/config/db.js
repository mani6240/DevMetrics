import mongoose from "mongoose";
import { env } from "./env.js";

export const getMongoConnectionTarget = () => {
  try {
    const url = new URL(env.mongodbUri);
    return {
      protocol: url.protocol,
      host: url.host || null,
      database: url.pathname.replace(/^\//, "") || null
    };
  } catch {
    return {
      protocol: null,
      host: null,
      database: null
    };
  }
};

export const connectDb = async () => {
  await mongoose.connect(env.mongodbUri, {
    serverSelectionTimeoutMS: env.mongodbServerSelectionTimeoutMs
  });
  console.log("MongoDB connected");
};

export const getDbStatus = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
  };

  return {
    state: states[mongoose.connection.readyState] || "unknown",
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null
  };
};
