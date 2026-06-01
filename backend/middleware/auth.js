import jwt from "jsonwebtoken";

export function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token missing" });
  }

  jwt.verify(token, process.env.JWT_SECRET || "supersecretreplace_me", (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Require Admin role" });
  }
  next();
}

export function requireSeller(req, res, next) {
  if (!req.user || (req.user.role !== "SELLER" && req.user.role !== "ADMIN")) {
    return res.status(403).json({ error: "Require Seller or Admin role" });
  }
  next();
}
