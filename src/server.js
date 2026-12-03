const { createApp } = require("./app");

const port = process.env.PORT || 5000;
const app = createApp();

app.listen(port, () => {
  console.log(`Calculator running at http://localhost:${port}`);
});
