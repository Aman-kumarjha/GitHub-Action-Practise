const path = require("path");
const express = require("express");
const calculateRouter = require("./routes/calculate");

function createApp() {
  const app = express();

  app.use(express.json());
  app.use("/api", calculateRouter);
  app.use(express.static(path.join(__dirname, "..", "public")));

  app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed" || (error instanceof SyntaxError && error.status === 400)) {
      return res.status(400).json({ error: "Malformed JSON request" });
    }

    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = { createApp };
