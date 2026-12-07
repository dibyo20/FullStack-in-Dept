const express = require("express");
const http = require("node:http");
const app = express();

app.use(express.json());

const INSTANCE = process.env.INSTANCE || "Local";
const BACKENDS = require("../ecosystem.config").apps.map(({ name, env }) => ({
    name: env.INSTANCE || name,
    port: Number(env.PORT),
}));

const checkBackend = (backend) => new Promise((resolve) => {
    const request = http.get(
        {
            hostname: "127.0.0.1",
            port: backend.port,
            path: "/api/health",
        },
        (response) => {
            response.resume();
            resolve({
                ...backend,
                status: response.statusCode >= 200 && response.statusCode < 300
                    ? "healthy"
                    : "down",
            });
        },
    );

    request.setTimeout(2000, () => request.destroy());
    request.on("error", () => resolve({ ...backend, status: "down" }));
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        instance: INSTANCE,
        port: process.env.PORT
    })
})

app.get("/api/backends", async (req, res) => {
    const backends = await Promise.all(BACKENDS.map(checkBackend));
    res.json({ backends });
});

app.get("/api", (req, res) => {
    res.json({
        message: "Request successfully handled",
        instance: INSTANCE,
        port: process.env.PORT,
        timestamp: new Date().toISOString()
    })
})

module.exports = app;