# HTTP to HTTPS redirection
301 -> Moved Permanetly
302 -> Temporary Redirect
307 / 308 -> HTTP request methods preserve

server {
    listen 80;
    server_name example.com www.example.com;

    return 301 https://$host$request_uri;
}

$host -> requested Hostname
$request_uri -> original uri including query string
$scheme -> request protocol
$remote_addr -> client IP

add_header X-Content-Type-Options "nosniff" ;
add_header X-Frame-Options "SAMEORIGIN";
add_header Referrer-Policy "strict-origin-when-cross-origin";
CSP -> add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self';";
Permission Policy -> add_header Permissions-Policy "camera=(), microphone=(), geolocation=()"
HSTS -> add_header Strict-Transport-Security "max-age=63072000; includeSubDomains";

# Secure Cookies
res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 24*60*60*1000
})

# NGINX Request Hardening
server_tokens off; -> version info hide
client_max_body_size 10M; -> upload cap
location ~ /\.(?well-known) { deny all; }

# Common Issue
Too Many Redirects -> Conflicting redirect rules
CSP blocks React resources -> Missing allowed origins for scripts, styles, fonts, API Calls
Cookie not Saved -> Secure/SameSite/Domain Mismatch; HTTPS
403 Forbidden -> File Permissions or deny all 

server{
    listen 443 ssl;
    server_name example.com;
    root /var/www/myapp;
    index index.html;

    ssl_certificate     /etc/letsencrypt/live/://example.com;
    ssl_certificate_key /etc/letsencrypt/live/://example.com;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }

    location /api/{
        proxy_pass http://127.0.0.1:3000;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Errors
WebSocket upgrade fails -> http versioning, Chrome/DevTools/Network/Switching Protocols
400 / 404 / 502 / 504 -> location mismatch(400/404), Backend Port(502) pm2 logs, read/send timeouts(504)
