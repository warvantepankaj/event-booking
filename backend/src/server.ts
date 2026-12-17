import { env } from "./config/env.js";
import app from "./app.js";

const PORT = env.PORT;

app.listen(PORT, () => {
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Eventify backend running on port ${PORT}`);
  console.log(
    `Health check: http://localhost:${PORT}/api/v1/health/live`
  );
});
