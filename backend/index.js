const express = require("express");
const cors = require("cors");
const productosRoutes = require("./routes/productos");
const imagenesRoutes = require("./routes/imagenes");

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use("/productos", productosRoutes);
app.use("/imagenes", imagenesRoutes);

// Ruta base
app.get("/", (req, res) => {
  res.json({ message: "API Productos funcionando 🚀" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
