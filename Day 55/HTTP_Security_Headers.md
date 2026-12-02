# HTTP Security Headers --- Backend Revision

A practical study guide for understanding, configuring, and verifying
HTTP security headers in Node.js and Express applications.

------------------------------------------------------------------------

## 1. What are security headers?

**Security headers are HTTP response headers that instruct browsers how
to handle a website and its resources securely.**

They help reduce risks from common web attacks and browser behaviors,
including:

-   Cross-Site Scripting (XSS)
-   Clickjacking
-   MIME-type sniffing
-   Man-in-the-Middle (MITM) attacks
-   Information leakage
-   Unintended cross-origin resource loading

A backend can add these headers to its HTTP responses. The browser then
enforces the applicable policies.

### Example: ordinary response

``` http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Users fetched successfully"
}
```

### Example: response with security headers

``` http
HTTP/1.1 200 OK
Content-Type: application/json
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000
Referrer-Policy: strict-origin-when-cross-origin

{
  "message": "Users fetched successfully"
}
```

Security headers usually do not change the response body. They tell the
browser which security rules to apply.

> **Important:** Security headers are primarily browser-enforced
> protections. They do not replace authentication, authorization, input
> validation, secure database operations, or other backend security
> controls.

------------------------------------------------------------------------

## 2. How many security headers are there?

There is no single fixed number of security headers. HTTP has many
standardized headers, and security-related headers evolve over time.
Some are modern standards, some are legacy headers, and some are
browser-specific.

This guide covers 12 important headers and policies for backend
development, followed by additional headers worth knowing.

------------------------------------------------------------------------

# Part A --- The 12 important security headers

## 3. Strict-Transport-Security (HSTS)

**Category:** Transport security\
**Purpose:** Tells browsers to communicate with your website using HTTPS
for a specified period.

Suppose a website supports both:

-   `http://example.com`
-   `https://example.com`

An attacker on an insecure network may try to intercept an HTTP
connection or redirect the user. HSTS tells a supporting browser to use
HTTPS for future requests to that domain.

### Header

``` http
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

### Directives

  -----------------------------------------------------------------------
  Directive                           Meaning
  ----------------------------------- -----------------------------------
  `max-age=31536000`                  Remember the policy for 31,536,000
                                      seconds (one year).

  `includeSubDomains`                 Apply the policy to subdomains as
                                      well.
  -----------------------------------------------------------------------

For example, the policy may also apply to:

-   `api.example.com`
-   `admin.example.com`
-   `blog.example.com`

### Express implementation with Helmet

``` javascript
app.use(
  helmet.hsts({
    maxAge: 31536000,
    includeSubDomains: true
  })
);
```

### Important points

-   Enable HSTS only after HTTPS is correctly configured.
-   Use `includeSubDomains` only when all relevant subdomains support
    HTTPS.
-   HSTS does not encrypt HTTP itself. It instructs supporting browsers
    to use HTTPS.
-   HSTS is remembered by the browser for the configured `max-age`.

------------------------------------------------------------------------

## 4. Content-Security-Policy (CSP)

**Category:** Content and XSS protection\
**Purpose:** Controls which sources a browser is allowed to load
resources from.

A website may load JavaScript from its own origin:

``` html
<script src="https://example.com/app.js"></script>
```

An attacker may try to inject a script from an untrusted origin:

``` html
<script src="https://attacker.com/malicious.js"></script>
```

CSP lets the website tell the browser which sources are trusted. A
properly configured policy can help mitigate XSS and other
content-injection attacks.

### Header

``` http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'
```

### Important directives

  -----------------------------------------------------------------------
  Directive                           Purpose
  ----------------------------------- -----------------------------------
  `default-src`                       Default policy for resource types
                                      without a more specific directive.

  `script-src`                        Controls JavaScript sources.

  `style-src`                         Controls CSS sources.

  `img-src`                           Controls image sources.

  `font-src`                          Controls font sources.

  `connect-src`                       Controls connections such as
                                      `fetch`, XHR, and WebSocket.

  `media-src`                         Controls audio and video sources.

  `frame-src`                         Controls sources from which the
                                      page may load nested browsing
                                      contexts.

  `frame-ancestors`                   Controls which sites may embed the
                                      page.

  `object-src`                        Controls resources loaded through
                                      elements such as `object` and
                                      `embed`.
  -----------------------------------------------------------------------

### Common source values

  -----------------------------------------------------------------------
  Value                               Meaning
  ----------------------------------- -----------------------------------
  `'self'`                            Allow resources from the same
                                      origin.

  `'none'`                            Block all resources for that
                                      directive.

  `https:`                            Allow resources served over HTTPS.

  `'unsafe-inline'`                   Allow inline scripts or styles,
                                      depending on the directive. This
                                      weakens protection and should
                                      generally be avoided where
                                      possible.
  -----------------------------------------------------------------------

### Example

``` http
Content-Security-Policy: default-src 'self'; script-src 'self'; img-src 'self' https://images.example.com; object-src 'none'; frame-ancestors 'none'
```

This policy means:

-   JavaScript can load only from the same origin.
-   Images can load from the same origin and the specified image host.
-   Embedded plugin content is blocked.
-   Other websites cannot embed the page.

### Express implementation with Helmet

``` javascript
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"]
    }
  })
);
```

### Important points

-   CSP is especially important for the frontend HTML document that the
    browser renders.
-   If Express only returns JSON APIs, CSP on those JSON responses
    generally provides little protection against XSS in a separately
    hosted React frontend.
-   Configure CSP according to the resources your application actually
    uses.
-   A restrictive policy can break Google OAuth, payment integrations,
    image hosts, external fonts, scripts, and other third-party
    resources.
-   Avoid blindly adding `'unsafe-inline'` or broad source permissions.

------------------------------------------------------------------------

## 5. X-Frame-Options

**Category:** Clickjacking protection\
**Purpose:** Controls whether other websites can embed your page inside
a frame or iframe.

### What is clickjacking?

Imagine a banking website has a button labelled **Transfer Money**. An
attacker embeds the banking website in an invisible iframe on another
page. The attacker tricks a user into clicking what appears to be an
ordinary button, but the click lands on the banking website's transfer
button.

This is clickjacking.

### Header

``` http
X-Frame-Options: DENY
```

### Common values

  Value          Meaning
  -------------- -------------------------------------------------
  `DENY`         No website can embed the page.
  `SAMEORIGIN`   Only pages from the same origin can embed it.
  `ALLOW-FROM`   Legacy value; not supported by modern browsers.

### Express implementation with Helmet

``` javascript
app.use(
  helmet.frameguard({
    action: "deny"
  })
);
```

### Important points

-   `DENY` is appropriate when the page should never be framed.
-   `SAMEORIGIN` allows same-origin framing.
-   Modern applications should generally use CSP's `frame-ancestors`
    directive as the primary control.
-   X-Frame-Options remains useful for compatibility with older
    browsers.

------------------------------------------------------------------------

## 6. X-Content-Type-Options

**Category:** MIME-sniffing protection\
**Purpose:** Prevents browsers from trying to guess a resource's MIME
type instead of respecting its declared `Content-Type`.

For example, the server may return:

``` http
Content-Type: text/plain
```

But the file contains content that could be interpreted as JavaScript.
Some browser behaviors may attempt to interpret content differently from
the declared type. This is known as MIME sniffing.

### Header

``` http
X-Content-Type-Options: nosniff
```

`nosniff` tells the browser to respect the declared MIME type rather
than sniffing the content.

### Express implementation with Helmet

``` javascript
app.use(helmet.noSniff());
```

### Important points

-   Set the correct `Content-Type` for responses.
-   `nosniff` does not sanitize uploaded files or make unsafe files
    safe.
-   File uploads still require validation, safe storage, and appropriate
    serving behavior.

------------------------------------------------------------------------

## 7. Referrer-Policy

**Category:** Privacy protection\
**Purpose:** Controls how much information about the current page is
sent in the `Referer` request header when navigating or requesting
another resource.

Suppose a user visits:

``` text
https://example.com/profile?id=123&token=abc
```

Then the user clicks an external link. Depending on the policy, some
information about the previous URL may be sent to the external website.

This can expose information contained in URLs.

### Header

``` http
Referrer-Policy: strict-origin-when-cross-origin
```

### Common values

  -----------------------------------------------------------------------
  Value                               Meaning
  ----------------------------------- -----------------------------------
  `no-referrer`                       Never send referrer information.

  `same-origin`                       Send referrer information only to
                                      the same origin.

  `origin`                            Send only the origin.

  `strict-origin`                     Send only the origin when the
                                      security conditions permit; omit it
                                      on downgrade.

  `strict-origin-when-cross-origin`   Send the full URL for same-origin
                                      requests, only the origin for
                                      secure cross-origin requests, and
                                      no referrer for HTTPS-to-HTTP
                                      requests.
  -----------------------------------------------------------------------

### Express implementation with Helmet

``` javascript
app.use(
  helmet.referrerPolicy({
    policy: "strict-origin-when-cross-origin"
  })
);
```

### Important point

Avoid putting secrets, access tokens, or sensitive information in URLs.
Referrer policies reduce leakage but are not a substitute for keeping
secrets out of URLs.

------------------------------------------------------------------------

## 8. Permissions-Policy

**Category:** Browser feature and privacy control\
**Purpose:** Controls which browser features and APIs a page and its
embedded frames are allowed to use.

Examples of browser features include:

-   Camera
-   Microphone
-   Geolocation
-   Accelerometer
-   Payment API

If an application does not need a feature, it can restrict access to it.

### Header

``` http
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### Common policy values

  Value      Meaning
  ---------- ----------------------------------
  `()`       No origin is allowed.
  `(self)`   Only the same origin is allowed.
  `(*)`      All origins are allowed.

### Express implementation

``` javascript
app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  next();
});
```

### Practical example

An e-commerce website may not need camera or microphone access, so it
can disable those features.

However, an application with video calling must configure the policy to
allow the required camera and microphone access.

------------------------------------------------------------------------

## 9. Cross-Origin-Opener-Policy (COOP)

**Category:** Browsing-context isolation\
**Purpose:** Controls whether a document shares its browsing context
group with cross-origin documents.

A page can open another page using:

``` javascript
window.open("https://attacker.com");
```

Browser window references can create interactions between an opener and
an opened page. COOP helps isolate browsing contexts and prevents
certain cross-origin window interactions.

### Header

``` http
Cross-Origin-Opener-Policy: same-origin
```

### Common values

  -----------------------------------------------------------------------
  Value                               Meaning
  ----------------------------------- -----------------------------------
  `unsafe-none`                       Default behavior.

  `same-origin`                       Isolates the browsing context to
                                      the same origin.

  `same-origin-allow-popups`          Allows certain popup relationships
                                      while retaining isolation behavior
                                      for other contexts.
  -----------------------------------------------------------------------

### Express implementation with Helmet

``` javascript
app.use(
  helmet.crossOriginOpenerPolicy({
    policy: "same-origin"
  })
);
```

### Important points

-   COOP is relevant to browsing-context isolation.
-   Be careful when an application uses OAuth popups or payment flows.
-   A strict policy can affect popup communication and integrations that
    depend on opener relationships.

------------------------------------------------------------------------

## 10. Cross-Origin-Resource-Policy (CORP)

**Category:** Cross-origin resource protection\
**Purpose:** Controls whether other origins can load a resource.

Suppose your backend serves:

``` text
https://example.com/private-image.png
```

Another website attempts to load that resource. CORP can restrict which
origins are allowed to load it.

### Header

``` http
Cross-Origin-Resource-Policy: same-origin
```

### Common values

  Value            Meaning
  ---------------- ---------------------------------------------
  `same-origin`    Only the same origin may load the resource.
  `same-site`      Same-site origins may load the resource.
  `cross-origin`   Cross-origin loading is allowed.

### Express implementation with Helmet

``` javascript
app.use(
  helmet.crossOriginResourcePolicy({
    policy: "same-origin"
  })
);
```

### CORP vs CORS

-   **CORS** controls whether browser JavaScript can access a
    cross-origin response.
-   **CORP** controls whether a resource can be loaded cross-origin
    under the browser's resource policy.

They solve different problems.

------------------------------------------------------------------------

## 11. Cross-Origin-Embedder-Policy (COEP)

**Category:** Cross-origin embedding control\
**Purpose:** Controls whether a document can load cross-origin resources
that have not explicitly opted into being embedded.

For example, a page loads an external image or script. COEP can require
cross-origin resources to explicitly permit their use.

### Header

``` http
Cross-Origin-Embedder-Policy: require-corp
```

Another commonly used value:

``` http
Cross-Origin-Embedder-Policy: credentialless
```

### Express implementation with Helmet

``` javascript
app.use(
  helmet.crossOriginEmbedderPolicy({
    policy: "require-corp"
  })
);
```

### Important points

-   COEP is often used alongside COOP and CORP.
-   These policies can help a page achieve cross-origin isolation.
-   COEP can break external images, scripts, fonts, and other resources
    if they do not meet the required cross-origin rules.
-   Do not enable it blindly; test all third-party resources.

------------------------------------------------------------------------

## 12. X-Permitted-Cross-Domain-Policies

**Category:** Legacy compatibility\
**Purpose:** Controls whether certain legacy clients, particularly Adobe
products, can load cross-domain policy files.

These policy files can grant cross-domain access. Modern applications
generally do not need to permit these policies.

### Header

``` http
X-Permitted-Cross-Domain-Policies: none
```

### Express implementation with Helmet

``` javascript
app.use(
  helmet.permittedCrossDomainPolicies({
    permittedPolicies: "none"
  })
);
```

### Important point

`none` prevents the use of cross-domain policy files by the relevant
legacy clients.

------------------------------------------------------------------------

## 13. Clear-Site-Data

**Category:** Browser site-data cleanup\
**Purpose:** Tells the browser to clear specified site data.

For example, after logout, an application may want the browser to clear
selected site data.

### Header

``` http
Clear-Site-Data: "cache", "cookies", "storage"
```

### Directives

  Directive               Meaning
  ----------------------- ----------------------------------------------
  `"cache"`               Clear browser cache.
  `"cookies"`             Clear cookies.
  `"storage"`             Clear site storage, including local storage.
  `"executionContexts"`   Reload affected browsing contexts.

### Express implementation

``` javascript
app.post("/api/logout", (req, res) => {
  res.setHeader(
    "Clear-Site-Data",
    '"cache", "cookies", "storage"'
  );

  res.clearCookie("token");

  res.status(200).json({
    message: "Logged out successfully"
  });
});
```

### Important points

-   Use this header carefully because it can clear more data than
    intended.
-   It does not replace server-side session invalidation or JWT
    revocation.
-   Clearing browser storage does not invalidate a token that remains
    valid on the server or is stored elsewhere.

------------------------------------------------------------------------

## 14. Cache-Control

**Category:** Response caching and privacy\
**Purpose:** Controls how browsers and intermediary caches store HTTP
responses.

Suppose a backend returns sensitive account information:

``` json
{
  "name": "Example User",
  "email": "user@example.com",
  "accountBalance": 50000
}
```

The application may not want sensitive account information to remain
stored in browser or shared caches.

### Header

``` http
Cache-Control: no-store
```

### Common directives

  -----------------------------------------------------------------------
  Directive                           Meaning
  ----------------------------------- -----------------------------------
  `no-store`                          Do not store the response.

  `no-cache`                          A stored response must be
                                      revalidated before reuse. It does
                                      not mean that storage is forbidden.

  `private`                           Only private caches may store the
                                      response; shared caches must not.

  `public`                            Shared caches may store the
                                      response when other caching rules
                                      permit.

  `max-age=3600`                      The response can be considered
                                      fresh for 3600 seconds.
  -----------------------------------------------------------------------

### Express implementation

``` javascript
app.use("/api/private", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
```

### Important points

-   `no-store` is often appropriate for sensitive authentication,
    profile, and payment responses.
-   `no-cache` and `no-store` do not mean the same thing.
-   Public static assets may benefit from caching, while sensitive API
    responses generally need stricter caching rules.

------------------------------------------------------------------------

# Part B --- Additional headers to know

## 15. X-DNS-Prefetch-Control

**Purpose:** Controls browser DNS prefetching.

DNS prefetching allows a browser to resolve domain names before a user
follows a link to them.

Example:

``` http
X-DNS-Prefetch-Control: off
```

Helmet implementation:

``` javascript
app.use(helmet.dnsPrefetchControl());
```

This is a browser behavior and privacy/performance-related control
rather than a primary application security boundary.

------------------------------------------------------------------------

## 16. X-XSS-Protection

**Purpose:** An older browser header that enabled built-in XSS filters
in some browsers.

Example of the legacy header:

``` http
X-XSS-Protection: 1; mode=block
```

### Important points

-   This header is deprecated.
-   Modern applications should not rely on browser XSS filters.
-   Use a properly configured CSP and secure coding practices instead.
-   Helmet disables the legacy XSS filter by default in its standard
    configuration.

------------------------------------------------------------------------

## 17. Content-Security-Policy-Report-Only

**Purpose:** Lets developers monitor CSP violations without enforcing
the policy.

Suppose you want to introduce CSP but are unsure whether it will break
your React application.

You can first send:

``` http
Content-Security-Policy-Report-Only: default-src 'self'
```

The browser reports policy violations but does not block resources
because of this report-only policy.

This lets developers test and refine a CSP before enforcing it.

**Difference:**

  -----------------------------------------------------------------------
  CSP                                 CSP-Report-Only
  ----------------------------------- -----------------------------------
  Enforces the policy.                Monitors violations without
                                      enforcing the policy.

  Disallowed resources are blocked.   Disallowed resources are not
                                      blocked by this policy.

  Used for active protection.         Used to test and refine a policy.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 18. Upgrade-Insecure-Requests

**Purpose:** Instructs the browser to treat insecure resource URLs as
requests that should be upgraded to secure HTTPS URLs.

Example:

``` http
Upgrade-Insecure-Requests: 1
```

It can help when a page contains old resource URLs that use HTTP. It is
not a replacement for correctly migrating the application and its
resources to HTTPS.

------------------------------------------------------------------------

## 19. Reporting-Endpoints

**Purpose:** Defines named endpoints to which supporting browsers can
send certain reports, such as reports generated by reporting-enabled
browser policies.

Example:

``` http
Reporting-Endpoints: default="https://example.com/reports"
```

This header defines a reporting endpoint. A reporting policy, such as a
report-enabled CSP configuration, must also be configured to generate
the relevant reports.

------------------------------------------------------------------------

# Part C --- Practical Express implementation

## 20. What is Helmet.js?

**Helmet** is a Node.js middleware package that helps configure HTTP
security headers in Express applications.

Official package documentation: https://helmetjs.github.io/

### Step 1: Install Helmet

``` bash
npm install helmet
```

### Step 2: Import Express and Helmet

``` javascript
import express from "express";
import helmet from "helmet";

const app = express();
```

### Step 3: Apply Helmet

``` javascript
app.use(helmet());
```

This applies Helmet's default security configuration.

Helmet configures several important headers, including:

-   Content-Security-Policy
-   Strict-Transport-Security
-   X-Content-Type-Options
-   X-Frame-Options
-   Referrer-Policy
-   Cross-Origin-Opener-Policy
-   Cross-Origin-Resource-Policy
-   Cross-Origin-Embedder-Policy
-   X-Permitted-Cross-Domain-Policies
-   X-DNS-Prefetch-Control

Helmet also removes the `X-Powered-By` response header by default.

> **Important:** Helmet's defaults are not a universal production
> configuration. Some defaults can interfere with third-party
> integrations and frontend resources. Review and configure them
> according to your application.

------------------------------------------------------------------------

## 21. Example: Customize Helmet configuration

``` javascript
import express from "express";
import helmet from "helmet";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"]
      }
    },

    crossOriginEmbedderPolicy: false
  })
);

// Additional Permissions Policy
app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  next();
});

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Security headers configured"
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
```

### Application-specific configuration

A real MERN application may use:

-   ImageKit for images.
-   Google OAuth for authentication.
-   Razorpay for payments.
-   External fonts.
-   WebRTC for video calling.
-   Third-party scripts and frames.

The CSP, COOP, COEP, CORP, and Permissions-Policy settings must account
for the application's actual integrations.

For example:

-   If you use ImageKit, configure the required image origin.
-   If you use Google OAuth, account for its popup and redirect flows.
-   If you use Razorpay, account for its required scripts, frames, and
    connections.
-   If you use WebRTC, check camera, microphone, and cross-origin
    requirements.

### Important: API server vs frontend server

If Express only serves JSON APIs and React is hosted separately:

-   Configure security policies on the server that serves the React
    HTML.
-   Helmet on the API alone does not secure the frontend document's
    script execution.
-   API responses still need suitable headers, such as appropriate cache
    controls and transport security.

------------------------------------------------------------------------

## 22. Verify security headers

After starting the backend, run:

``` bash
curl -I http://localhost:5000
```

You may see response headers similar to:

``` http
HTTP/1.1 200 OK
Content-Security-Policy: ...
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Strict-Transport-Security: ...
Referrer-Policy: ...
Cross-Origin-Opener-Policy: same-origin
```

The exact headers and values depend on your Helmet version and
configuration.

### Verify using Chrome DevTools

1.  Open your website in Chrome.
2.  Open Developer Tools.
3.  Go to the Network tab.
4.  Select an API or document request.
5.  Open the Response Headers section.
6.  Inspect the security headers returned by the server.

For production, verify the public HTTPS endpoint too, because Nginx or
another reverse proxy may add, override, or remove headers.

------------------------------------------------------------------------

# Part D --- Related concepts and distinctions

## 23. Security Headers vs CORS

This is a common backend interview topic.

  -------------------------------------------------------------------------
  Security headers                    CORS
  ----------------------------------- -------------------------------------
  A broad set of HTTP response        A browser mechanism for controlling
  headers that define browser         cross-origin access to responses.
  security policies.                  

  Includes CSP, HSTS, CORP, COOP, and Uses headers such as
  other policies.                     `Access-Control-Allow-Origin` and
                                      `Access-Control-Allow-Credentials`.

  Protects against or mitigates       Controls which origins may access
  different browser-based risks.      cross-origin responses through
                                      browser APIs.
  -------------------------------------------------------------------------

### Example CORS configuration

``` javascript
import cors from "cors";

app.use(
  cors({
    origin: "https://example.com",
    credentials: true
  })
);
```

-   `origin` specifies the permitted frontend origin.
-   `credentials: true` allows credentialed cross-origin requests when
    the browser's other credential rules are satisfied.

### Important points

-   CORS is not a replacement for authentication or authorization.
-   CORS does not prevent non-browser clients from calling your APIs.
-   CSP and CORP are not substitutes for CORS.
-   Each mechanism solves a different problem.

------------------------------------------------------------------------

## 24. COOP vs CORP vs COEP

These three policies are easy to confuse.

  ------------------------------------------------------------------------------
  Policy                  Full form                      Main purpose
  ----------------------- ------------------------------ -----------------------
  COOP                    Cross-Origin-Opener-Policy     Isolates browsing
                                                         contexts and controls
                                                         opener relationships.

  CORP                    Cross-Origin-Resource-Policy   Controls which origins
                                                         may load a resource.

  COEP                    Cross-Origin-Embedder-Policy   Controls cross-origin
                                                         resources embedded by a
                                                         document.
  ------------------------------------------------------------------------------

They are often discussed together because suitable combinations can help
a page achieve cross-origin isolation.

------------------------------------------------------------------------

# Part E --- Production considerations

## 25. Important things to remember for production

### 1. HTTPS and HSTS

-   Configure HTTPS properly using your reverse proxy or hosting
    infrastructure.
-   Enable HSTS only after HTTPS is correctly configured.
-   Be careful with `includeSubDomains`.

### 2. Do not blindly enable COEP

It can break third-party resources that do not meet its requirements.

### 3. Configure CSP carefully

A restrictive CSP can break:

-   Google OAuth
-   Razorpay
-   ImageKit
-   External fonts
-   External scripts
-   Embedded resources

Test the policy before enforcing it in production.

### 4. Security headers are not sufficient security

You still need:

-   Input validation and sanitization.
-   Password hashing using bcrypt or Argon2.
-   Secure cookies (`HttpOnly`, `Secure`, and appropriate `SameSite`
    settings).
-   Authentication and authorization.
-   Rate limiting.
-   CSRF protection where applicable.
-   Proper CORS configuration.
-   SQL/NoSQL injection protection.
-   Secure file uploads.

### 5. Nginx can also configure headers

Security headers can be configured at the reverse-proxy layer rather
than exclusively in Express.

However:

-   Avoid conflicting values at Nginx and Express.
-   Avoid duplicate security headers.
-   Verify the final response received by the browser.
-   Decide which layer is responsible for each header.

------------------------------------------------------------------------

# Part F --- Revision checklist

## 26. The 12 main headers at a glance

  --------------------------------------------------------------------------------------
                           No. Header / Policy                     Main purpose
  ---------------------------- ----------------------------------- ---------------------
                             1 Strict-Transport-Security (HSTS)    Enforces HTTPS in
                                                                   supporting browsers.

                             2 Content-Security-Policy (CSP)       Restricts resource
                                                                   loading and helps
                                                                   mitigate XSS.

                             3 X-Frame-Options                     Helps protect against
                                                                   clickjacking.

                             4 X-Content-Type-Options              Prevents MIME
                                                                   sniffing.

                             5 Referrer-Policy                     Controls referrer
                                                                   information leakage.

                             6 Permissions-Policy                  Restricts browser
                                                                   features and APIs.

                             7 Cross-Origin-Opener-Policy (COOP)   Controls
                                                                   browsing-context
                                                                   isolation.

                             8 Cross-Origin-Resource-Policy (CORP) Restricts
                                                                   cross-origin resource
                                                                   loading.

                             9 Cross-Origin-Embedder-Policy (COEP) Controls cross-origin
                                                                   embedding.

                            10 X-Permitted-Cross-Domain-Policies   Restricts legacy
                                                                   cross-domain policy
                                                                   files.

                            11 Clear-Site-Data                     Clears selected
                                                                   browser site data.

                            12 Cache-Control                       Controls response
                                                                   caching.
  --------------------------------------------------------------------------------------

## 27. Priority for learning

This is a learning priority, not a universal deployment order.

  -----------------------------------------------------------------------------------
  Priority                Header                              What to understand
  ----------------------- ----------------------------------- -----------------------
  1                       CSP                                 Resource restrictions
                                                              and XSS mitigation.

  2                       HSTS                                HTTPS enforcement in
                                                              browsers.

  3                       X-Content-Type-Options              MIME-sniffing
                                                              prevention.

  4                       X-Frame-Options                     Clickjacking
                                                              protection.

  5                       Referrer-Policy                     Referrer information
                                                              control.

  6                       Permissions-Policy                  Browser feature
                                                              restrictions.

  7                       COOP                                Browsing-context
                                                              isolation.

  8                       CORP                                Cross-origin resource
                                                              loading.

  9                       COEP                                Cross-origin embedding
                                                              requirements.

  10                      Cache-Control                       Sensitive response
                                                              caching.

  11                      Clear-Site-Data                     Browser data cleanup.

  12                      X-Permitted-Cross-Domain-Policies   Legacy cross-domain
                                                              policy control.
  -----------------------------------------------------------------------------------

## 28. What to study for each header

For every security header, make sure you can explain these three things:

1.  **Purpose:** What vulnerability, risk, or browser behavior does it
    address?
2.  **Browser behavior:** How does the browser enforce the policy?
3.  **Implementation:** How would you configure it in Express and verify
    it in production?

Also be able to explain:

-   Security headers vs CORS.
-   CSP vs CSP-Report-Only.
-   COOP vs CORP vs COEP.
-   `Cache-Control: no-cache` vs `no-store`.
-   Why HSTS should only be enabled after HTTPS is configured.
-   Why Helmet defaults must be reviewed for a real application.
-   Why API security headers and frontend document security policies are
    not always the same.

------------------------------------------------------------------------

**End of notes --- HTTP Security Headers / Backend Revision**
