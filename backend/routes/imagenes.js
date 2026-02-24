const express = require("express");
const router = express.Router();
const {
  getImagenes,
  getImagenById,
  getImagenesByProducto,
  createImagen,
  updateImagen,
  deleteImagen,
} = require("../controllers/imagenesController");

router.get("/", getImagenes);
router.get("/producto/:id_producto", getImagenesByProducto);
router.get("/:id", getImagenById);
router.post("/", createImagen);
router.put("/:id", updateImagen);
router.delete("/:id", deleteImagen);

module.exports = router;
