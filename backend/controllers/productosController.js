const pool = require("../config/db");

// GET /productos — obtener todos los productos con sus imagenes
const getProductos = async (req, res) => {
  try {
    const [productos] = await pool.query("SELECT * FROM productos");

    // Para cada producto obtener sus imagenes
    const productosConImagenes = await Promise.all(
      productos.map(async (producto) => {
        const [imagenes] = await pool.query(
          "SELECT * FROM imagenes_producto WHERE id_producto = ?",
          [producto.id_producto]
        );
        return { ...producto, imagenes };
      })
    );

    res.json({ ok: true, data: productosConImagenes });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// GET /productos/:id — obtener un producto por ID con sus imagenes
const getProductoById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT * FROM productos WHERE id_producto = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, message: "Producto no encontrado" });
    }

    const [imagenes] = await pool.query(
      "SELECT * FROM imagenes_producto WHERE id_producto = ?",
      [id]
    );

    res.json({ ok: true, data: { ...rows[0], imagenes } });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// POST /productos — crear un producto (con imagenes opcionales)
const createProducto = async (req, res) => {
  try {
    const { nombre_producto, descripcion_producto, precio_producto, imagenes } = req.body;

    if (!nombre_producto || !descripcion_producto || precio_producto === undefined) {
      return res.status(400).json({
        ok: false,
        message: "nombre_producto, descripcion_producto y precio_producto son requeridos",
      });
    }

    const [result] = await pool.query(
      "INSERT INTO productos (nombre_producto, descripcion_producto, precio_producto) VALUES (?, ?, ?)",
      [nombre_producto, descripcion_producto, precio_producto]
    );

    const id_producto = result.insertId;

    // Insertar imagenes si se proporcionaron
    if (imagenes && Array.isArray(imagenes) && imagenes.length > 0) {
      const valoresImagenes = imagenes.map((url) => [url, id_producto]);
      await pool.query(
        "INSERT INTO imagenes_producto (url_imagen, id_producto) VALUES ?",
        [valoresImagenes]
      );
    }

    res.status(201).json({ ok: true, message: "Producto creado", id_producto });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// PUT /productos/:id — actualizar un producto
const updateProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_producto, descripcion_producto, precio_producto } = req.body;

    if (!nombre_producto || !descripcion_producto || precio_producto === undefined) {
      return res.status(400).json({
        ok: false,
        message: "nombre_producto, descripcion_producto y precio_producto son requeridos",
      });
    }

    const [result] = await pool.query(
      "UPDATE productos SET nombre_producto = ?, descripcion_producto = ?, precio_producto = ? WHERE id_producto = ?",
      [nombre_producto, descripcion_producto, precio_producto, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Producto no encontrado" });
    }

    res.json({ ok: true, message: "Producto actualizado" });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// DELETE /productos/:id — eliminar un producto y sus imagenes
const deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;

    // Eliminar imagenes primero por FK
    await pool.query("DELETE FROM imagenes_producto WHERE id_producto = ?", [id]);

    const [result] = await pool.query(
      "DELETE FROM productos WHERE id_producto = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Producto no encontrado" });
    }

    res.json({ ok: true, message: "Producto eliminado" });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

module.exports = {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto,
};
