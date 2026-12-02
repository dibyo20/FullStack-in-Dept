const express = require('express');
const app = express();

app.set('trust proxy', 1);

app.get('/api/login', (req, res) => {
    res.status(200).json({
        host: req.hostname,
        ip: req.ip,
        ips: req.ips,
        protocol: req.protocol,
        isSecure: req.secure
    })
})

app.listen(5000, "127.0.0.1");