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
// Base de datos temporal de usuarios (US-AUTH-01)
const usuarios = [
  { id: 1, username: "cajero1", password: "123", rol: "Cajero", nombre: "Juan" },
  { id: 2, username: "lider", password: "admin123", rol: "Cajero Líder", nombre: "María" }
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
// Endpoint para validar el Login (US-AUTH-01)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  // Buscamos si existe un usuario con esas credenciales exactas
  const user = usuarios.find(u => u.username === username && u.password === password);

  if (user) {
    // Si existe, devolvemos sus datos (excepto la contraseña por seguridad)
    res.json({ success: true, rol: user.rol, nombre: user.nombre });
  } else {
    // Si no existe o la contraseña está mal, enviamos un error 401 (No autorizado)
    res.status(401).json({ success: false, message: "Usuario o contraseña incorrectos" });
  }
});

// --- ESTADO GLOBAL DE LA CAJA (US-CAJ-01) ---
let estadoCaja = {
  abierta: false,
  saldoInicial: 0,
  cajeroId: null,
  nombreCajero: ""
};

// Endpoint para obtener el estado actual de la caja
app.get('/api/caja/estado', (req, res) => {
  res.json(estadoCaja);
});

// Endpoint para que el Cajero Líder abra la caja
app.post('/api/caja/abrir', (req, res) => {
  const { saldoInicial, cajeroId, nombreCajero } = req.body;
  
  if (estadoCaja.abierta) {
    return res.status(400).json({ success: false, message: "La caja ya está abierta." });
  }
  
  estadoCaja = { abierta: true, saldoInicial: Number(saldoInicial), cajeroId, nombreCajero };
  res.json({ success: true, message: "Caja abierta", estado: estadoCaja });
});

// Endpoint para cerrar la caja
app.post('/api/caja/cerrar', (req, res) => {
  estadoCaja = { abierta: false, saldoInicial: 0, cajeroId: null, nombreCajero: "" };
  res.json({ success: true, message: "Caja cerrada", estado: estadoCaja });
});
// Levantar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(` Servidor de caja activo en el puerto ${PORT}`);
});