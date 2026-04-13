import { config } from "./config.js";
import { createApp } from "./app.js";

const app = createApp();

app.listen(config.port, () => {
  console.log(`kula-assistant API running at http://localhost:${config.port}`);
});
