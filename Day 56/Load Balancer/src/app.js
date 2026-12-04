const express = require("express");
const app = express();

app.use(express.json());

const INSTANCE = process.env.INSTANCE || "Local";

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        instance: INSTANCE,
        port: process.env.PORT
    })
})

app.get("/api", (req, res) => {
    res.json({
        message: "Request successfully handled",
        instance: INSTANCE,
        port: process.env.PORT,
        timestamp: new Date().toISOString()
    })
})

module.exports = app;