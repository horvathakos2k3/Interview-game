import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

// Behind a reverse proxy / load balancer in production, trust the first
// proxy hop so req.ip (and therefore the rate limiter) sees the real client
// IP from X-Forwarded-For, not the proxy's address. The value is the NUMBER
// of trusted proxies in front of the app — adjust it to your platform.
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(compression());
// CORS: only allow the configured frontend origin. We do NOT set
// credentials: true, because authentication uses a Bearer token in the
// Authorization header, not cookies — cross-origin cookie support is
// neither used nor needed here.
app.use(
  cors({
    origin: env.FRONTEND_URL,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);