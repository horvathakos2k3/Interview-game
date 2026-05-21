import { app } from "./App.js";
import { env } from "./config/env.js";
import "./config/firebase.js";
app.listen(env.PORT, () => {
  console.log(`🚀 Quiz API server running on port ${env.PORT}`);
  console.log(`📊 Health check: http://localhost:${env.PORT}/api/health`);
  console.log(`🎯 Environment: ${env.NODE_ENV}`);
});