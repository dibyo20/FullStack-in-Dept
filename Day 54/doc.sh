GET /products/100?sort=price
Host: example.com

1. Browser send a request.
2. NGINX recieves it on a listening port (usually 80 for HTTP or 443 for HTTPS).
3. NGINX selects the appropriate server block.
4. NGINX evaluates the location rules.
5. NGINX selects the location that applies.
6. It performs the configured actions.
7. It returns a response.

# Location
server {
    listen 80;
    server_name  *example.domain*;

    location / {
        root /var/www/example;
    }

    location /api/{
        #API request handling
    }
}

# The 5 URI Location Match Types
=
location = /login

None
location /blog/

^~
location ^~ /images/

~
location ~ \.php$

~*
location ~* \.(jpg|png)$

#Demo
server{
    listen 80;

    location = /login { return 200 "Exact Login"; }
    location ^~ /assests/ { return 200 "Priority Assets"; }
    location ~* \.(jpg|png)$ { return 200 "Image REGEX"; }
    location /api/ { return 200 "API PREFIX"; }
    location / { return 200 "ROOT PREFIX"; }
}

# root & alias
location /images/ { root var/www/site; } # /var/www/site + /images/logo.png

location /images/ { alias var/www/assests/; } # /var/www/assests/ + logo.png

# index
Handles directory index file selection... index.html, index.htm, index.php

# try_files
location / {
    try_files $uri $uri/ /index.html;
}

# Production React SPA Config (with asset isolation)
server{
    listen 80;
    server_name example.domain;

    root /var/www/react-spa;
    index index.html;

    location ^~ /assets/ {
        try_files $uri =404;
    }

    location ~* \.(?:css|js|png|jpg|jpeg|gif|ico|svg)$ {
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Custom 404 pages
Create -> /var/www/react-spa/404.html

error_ page 404 /404.html;
location = /404.html {
    internal;
}