export function requireAdmin(req, res, next) {
  const configuredKey = process.env.ADMIN_KEY;
  if (!configuredKey || configuredKey === "change-this-strong-secret-key") {
    return res.status(503).json({
      error: "ADMIN_KEY is not configured securely in server/.env. Set a custom ADMIN_KEY to enable admin routes.",
    });
  }

  const suppliedKey = req.header("x-admin-key") || "";
  if (suppliedKey !== configuredKey) {
    return res.status(401).json({ error: "Unauthorized: invalid admin key." });
  }

  return next();
}
