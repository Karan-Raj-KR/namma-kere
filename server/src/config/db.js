const mongoose = require('mongoose');

// Reuse the connection across serverless invocations and nodemon reloads.
const cache = (global.__nammaKereMongo ||= {
  conn: null,
  promise: null,
  memory: null,
});

async function connectDB() {
  if (cache.conn && mongoose.connection.readyState === 1) return cache.conn;

  if (!cache.promise) {
    cache.promise = (async () => {
      let uri = process.env.MONGODB_URI;

      if (!uri) {
        if (process.env.NODE_ENV === 'production') {
          throw new Error('MONGODB_URI is not configured for production');
        }
        const { MongoMemoryServer } = require('mongodb-memory-server');
        cache.memory = await MongoMemoryServer.create({
          instance: { dbName: 'namma_kere' },
        });
        uri = cache.memory.getUri();
        console.log('[db] using in-memory MongoDB for local development');
      }

      mongoose.set('strictQuery', true);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        maxPoolSize: 10,
      });
      console.log(`[db] connected to ${conn.connection.host}`);
      return conn;
    })();
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (cache.memory) {
    await cache.memory.stop();
    cache.memory = null;
  }
  cache.conn = null;
  cache.promise = null;
}

module.exports = { connectDB, disconnectDB };
