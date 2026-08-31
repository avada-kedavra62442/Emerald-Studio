import dotenv from "dotenv";

dotenv.config();

const { default: express } = await import("express");
const { default: cors } = await import("cors");
const { default: aiRoutes } = await import("./routes/ai.js");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(
  express.json({
    limit: "25mb"
  })
);

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    service: "Emerald Studio AI Server"
  });
});

app.use("/api/ai", aiRoutes);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log("");
    console.log("🟢 Emerald Studio server running");
    console.log(`http://localhost:${PORT}`);
    console.log("");
  });
}

export default app;     