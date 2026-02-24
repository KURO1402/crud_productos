const pool = require("../config/db");

// GET /imagenes — obtener todas las imagenes
const getImagenes = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM imagenes_producto");
    res.json({ ok: true, data: rows });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// GET /imagenes/:id — obtener una imagen por ID
const getImagenById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      "SELECT * FROM imagenes_producto WHERE id_imagen_producto = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, message: "Imagen no encontrada" });
    }

    res.json({ ok: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// GET /imagenes/producto/:id_producto — obtener imagenes de un producto
const getImagenesByProducto = async (req, res) => {
  try {
    const { id_producto } = req.params;
    const [rows] = await pool.query(
      "SELECT * FROM imagenes_producto WHERE id_producto = ?",
      [id_producto]
    );
    res.json({ ok: true, data: rows });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// POST /imagenes — agregar una imagen a un producto
const createImagen = async (req, res) => {
  try {
    const { url_imagen, id_producto } = req.body;

    if (!url_imagen || !id_producto) {
      return res.status(400).json({
        ok: false,
        message: "url_imagen e id_producto son requeridos",
      });
    }

    // Verificar que el producto existe
    const [producto] = await pool.query(
      "SELECT id_producto FROM productos WHERE id_producto = ?",
      [id_producto]
    );

    if (producto.length === 0) {
      return res.status(404).json({ ok: false, message: "Producto no encontrado" });
    }

    const [result] = await pool.query(
      "INSERT INTO imagenes_producto (url_imagen, id_producto) VALUES (?, ?)",
      [url_imagen, id_producto]
    );

    res.status(201).json({
      ok: true,
      message: "Imagen agregada",
      id_imagen_producto: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// PUT /imagenes/:id — actualizar una imagen
const updateImagen = async (req, res) => {
  try {
    const { id } = req.params;
    const { url_imagen, id_producto } = req.body;

    if (!url_imagen || !id_producto) {
      return res.status(400).json({
        ok: false,
        message: "url_imagen e id_producto son requeridos",
      });
    }

    const [result] = await pool.query(
      "UPDATE imagenes_producto SET url_imagen = ?, id_producto = ? WHERE id_imagen_producto = ?",
      [url_imagen, id_producto, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Imagen no encontrada" });
    }

    res.json({ ok: true, message: "Imagen actualizada" });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// DELETE /imagenes/:id — eliminar una imagen
const deleteImagen = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM imagenes_producto WHERE id_imagen_producto = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, message: "Imagen no encontrada" });
    }

    res.json({ ok: true, message: "Imagen eliminada" });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

module.exports = {
  getImagenes,
  getImagenById,
  getImagenesByProducto,
  createImagen,
  updateImagen,
  deleteImagen,
};
