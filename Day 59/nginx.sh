Several Problems During Traffic increrases
- Too many simultaneous connections
- File descriptor Limits reached
- CPU high
- Memory high
- Slow database queries
- NGINX can't accept more connections because of system limits

Check CPU Cores:
nproc

NGINX WORKER:
FD 3 - Client Connection
FD 4 - Express upstream connection
FD 5 - Log file
FD 6 - Another Client Connection

File descriptor:
4096 - handle
1024 - Limit -> Limit Reach -> Too many open files

ulimit:
ulimit -n #1024

Inspect the nginx service:
sudo systemctl show nginx -p LimitNOFILE

Inspect Master Process:
PID=$(cat /run/nginx.pid)
sudo grep "Max Open Files" /proc/$PID/limits


worker_rlimit_nofile 4096;

override:
sudo systemctl edit nginx
LimitNOFILE=4096
sudo systemctl deamon-reload
sudo systemctl restart nginx

sudo systemctl show nginx -p LimitNOFILE

events {
    worker_connections 1024;
    multi_accept on;
    accept_mutex on;
}

Proxy Buffering:
location /api/{
    proxy_pass http://backend_servers;
    proxy_buffering on;
    proxy_buffer_size 8k;
    proxy_buffers 8 16k;
}

Rollback Command For Nginx File:
sudo cp /etc/nginx/sites-available/clicksy.backup /etc/nginx/sites-available/clicksy && sudo nginx -t && sudo systemctl reload nginx