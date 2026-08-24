import { app } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/db.js";
import { runMigrations } from "./db/migrator.js";
import "./config/firebase.js";

// Boot sequence: migrations first, then start listening.
// If migrations fail we exit BEFORE binding the port — so an orchestrator
// (compose, Render, k8s) sees the container as failed and restarts it,
// instead of routing traffic to an app running against an outdated schema.
async function start() {
  try {
    await runMigrations();
  } catch (err) {
    console.error("❌ Migrations failed, aborting startup:", err);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Quiz API server running on port ${env.PORT}`);
    console.log(`📊 Health check: http://localhost:${env.PORT}/api/health`);
    console.log(`🎯 Environment: ${env.NODE_ENV}`);
  });

  // Graceful shutdown. Containers and PaaS platforms send SIGTERM on every
  // deploy/scale-down. We stop accepting new connections, let in-flight
  // requests finish, then drain the DB pool before exiting — so we neither
  // drop requests nor leak database connections.
  function shutdown(signal) {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(async () => {
      try {
        await pool.end();
        console.log("HTTP server closed and DB pool drained. Bye.");
        process.exit(0);
      } catch (err) {
        console.error("Error during shutdown:", err);
        process.exit(1);
      }
    });

    // Failsafe: if cleanup hangs, force-exit rather than block the platform.
    setTimeout(() => {
      console.error("Could not close in time, forcing shutdown.");
      process.exit(1);
    }, 10000).unref();
  }

  ["SIGTERM", "SIGINT"].forEach((sig) =>
    process.on(sig, () => shutdown(sig))
  );
}

start();