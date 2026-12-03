const express = require("express");
const { calculate } = require("../calculator");

const router = express.Router();

router.post("/calculate", (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }

  const outcome = calculate(req.body);
  if (!outcome.ok) {
    return res.status(400).json({ error: outcome.error });
  }

  return res.status(200).json({ result: outcome.result });
});

module.exports = router;
