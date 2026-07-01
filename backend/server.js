const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Base de datos temporal para el MVP de Ventas
const inventario = [
  { id: 1, codigo: "786001", nombre: "Leche Entera Larga Vida", precio: 1.20, stock: 45 },
  { id: 2, codigo: "786002", nombre: "Pan de Molde Blanco", precio: 2.15, stock: 12 },
  { id: 3, codigo: "786003", nombre: "Cubeta de Huevos x30", precio: 3.80, stock: 8 },
  { id: 4, codigo: "786004", nombre: "Coca Cola 2L", precio: 2.50, stock: 24 }
];

// Endpoint para buscar productos (US-VEN-01 y US-VEN-02)
app.get('/api/productos', (req, res) => {
  const { query } = req.query;
  
  if (!query) {
    return res.json(inventario); // Devuelve todo si no hay búsqueda
  }

  // Filtra por código exacto o coincidencias en el nombre
  const resultados = inventario.filter(prod => 
    prod.codigo === query || prod.nombre.toLowerCase().includes(query.toLowerCase())
  );
  
  res.json(resultados);
});

// Levantar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(` Servidor de caja activo en el puerto ${PORT}`);
});