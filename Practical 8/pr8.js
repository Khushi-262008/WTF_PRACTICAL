const express = require("express");
const session = require("express-session");
const app = express();
const PORT = process.env.PORT || 3000;

// Parse HTML form submissions.
app.use(express.urlencoded({ extended: false }));

// Session configuration. Use a persistent session store in production.
app.use(
  session({
    name: "library.sid",
    secret: process.env.SESSION_SECRET || "replace-this-development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 60 * 1000 // 30 minutes
    }
  })
);

// Demo-only accounts. In production, use a database and hashed passwords.
const members = [
  { id: 1, username: "student", password: "Student@123", role: "Student" },
  { id: 2, username: "staff", password: "Staff@123", role: "Staff" }
];

function page(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
body { font-family: Arial, sans-serif; max-width: 760px; margin: 40px auto;
padding: 0 18px; line-height: 1.5; color: #222; }
nav a { margin-right: 14px; }
input { display: block; margin: 8px 0 14px; padding: 9px; width: 95%; }
button { padding: 9px 16px; cursor: pointer; }
.panel { border: 1px solid #ddd; border-radius: 8px; padding: 18px; }
.muted { color: #555; }
</style>
</head>
<body>
<nav><a href="/">Home</a><a href="/resources">Library Resources</a><a href="/login">Login</a></nav>
${body}
</body>
</html>`;
}

// Route 1: Home page (public).
app.get("/", (req, res) => {
  res.send(page("Central City Library", `
<h1>Central City Library</h1>
<div class="panel">
<p>Welcome to the online membership portal.</p>
<p>Log in with a demo account to access protected library resources.</p>
<p><a href="/login">Member Login</a></p>
</div>
`));
});

// Route 2: Display the login form.
app.get("/login", (req, res) => {
  if (req.session.member) return res.redirect("/resources");
  res.send(page("Member Login", `
<h1>Member Login</h1>
<form method="post" action="/login">
<label for="username">Username</label>
<input id="username" name="username" autocomplete="username" required>
<label for="password">Password</label>
<input id="password" name="password" type="password"
autocomplete="current-password" required>
<button type="submit">Log in</button>
</form>
<p class="muted">Demo student: student / Student@123</p>
<p class="muted">Demo staff: staff / Staff@123</p>
`));
});

// Route 3: Process login credentials.
app.post("/login", (req, res, next) => {
  const { username, password } = req.body;
  const member = members.find(
    (m) => m.username === username && m.password === password
  );
  if (!member) {
    return res.status(401).send(page("Login Failed", `
<h1>Login failed</h1>
<p>Username or password is incorrect.</p>
<p><a href="/login">Try again</a></p>
`));
  }
  // Regenerate the session after authentication to reduce session-fixation risk.
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.member = {
      id: member.id,
      username: member.username,
      role: member.role
    };
    req.session.save((saveErr) => {
      if (saveErr) return next(saveErr);
      res.redirect("/resources");
    });
  });
});

// Authentication middleware for protected routes.
function requireLogin(req, res, next) {
  if (!req.session.member) {
    return res.redirect("/login");
  }
  next();
}

// Route 4: Protected library resources.
app.get("/resources", requireLogin, (req, res) => {
  const member = req.session.member;
  res.send(page("Library Resources", `
<h1>Library Resources</h1>
<div class="panel">
<p>Welcome, <strong>${member.username}</strong> (${member.role}).</p>
<p>You are authenticated and can access this protected page.</p>
<ul>
<li>Digital catalogue</li>
<li>Research journals</li>
<li>E-books and learning resources</li>
</ul>
<form method="post" action="/logout">
<button type="submit">Log out</button>
</form>
</div>
`));
});

// Route 5: End the session.
app.post("/logout", requireLogin, (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("library.sid", { httpOnly: true, sameSite: "lax" });
    res.redirect("/login");
  });
});

// Basic error handler.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("An unexpected server error occurred.");
});

app.listen(PORT, () => {
  console.log(`Central City Library app running at http://localhost:${PORT}`);
});
