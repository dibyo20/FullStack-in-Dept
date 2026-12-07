module.exports = {
  apps: [
    {
      name: "backend-1",
      script: "./server.js",
      instances: 1,
      exec_mode: "fork",
      env: {
        PORT: 8081,
        INSTANCE: "Backend-1",
        NODE_ENV: "production",
      },
    },
    {
      name: "backend-2",
      script: "./server.js",
      instances: 1,
      exec_mode: "fork",
      env: {
        PORT: 8082,
        INSTANCE: "Backend-2",
        NODE_ENV: "production",
      },
    },
    {
      name: "backend-3",
      script: "./server.js",
      instances: 1,
      exec_mode: "fork",
      env: {
        PORT: 8083,
        INSTANCE: "Backend-3",
        NODE_ENV: "production",
      },
    },
  ],
};