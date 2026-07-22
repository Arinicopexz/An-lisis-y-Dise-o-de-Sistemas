const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// --- ESTADO GLOBAL Y REGISTRO HISTÓRICO (ABCD-15) ---
let estadoCaja = {
  abierta: false,
  saldoInicial: 0,
  cajeroId: null,
  nombreCajero: "",
  movimientos: [],
  ventasTotales: 0 
};

// Historial simulado para que puedas ver el dashboard funcionando
let historialTransacciones = [
  { id: 1, cajeroId: 2, nombreCajero: 'Cajero Base', total: 15.50, fecha: '2026-07-15 09:00:00' },
  { id: 2, cajeroId: 2, nombreCajero: 'Cajero Base', total: 8.40, fecha: '2026-07-15 09:30:00' },
  { id: 3, cajeroId: 1, nombreCajero: 'Cajero Líder Principal', total: 45.00, fecha: '2026-07-15 10:00:00' },
  { id: 4, cajeroId: 2, nombreCajero: 'Cajero Base', total: 3.20, fecha: '2026-07-15 10:15:00' }
];

// Base de datos temporal para el MVP de Ventas
const inventario = [
  { id: 1, codigo: "786001", nombre: "Leche Entera Larga Vida", precio: 1.20, stock: 45 },
  { id: 2, codigo: "786002", nombre: "Pan de Molde Blanco", precio: 2.15, stock: 12 },
  { id: 3, codigo: "786003", nombre: "Cubeta de Huevos x30", precio: 3.80, stock: 8 },
  { id: 4, codigo: "786004", nombre: "Coca Cola 2L", precio: 2.50, stock: 24 }
];

// --- ENDPOINTS DE CAJA Y DASHBOARD (ABCD-15) ---
app.get('/api/caja/estado', (req, res) => {
  res.json(estadoCaja);
});

app.post('/api/caja/abrir', (req, res) => {
  const { saldoInicial, cajeroId, nombreCajero } = req.body;
  if (estadoCaja.abierta) return res.status(400).json({ success: false, message: "La caja ya está abierta." });
  
  estadoCaja = { abierta: true, saldoInicial: Number(saldoInicial), cajeroId, nombreCajero, movimientos: [], ventasTotales: 0 };
  res.json({ success: true, message: "Caja abierta", estado: estadoCaja });
});

app.post('/api/caja/venta', (req, res) => {
  const { totalVenta, cajeroId, nombreCajero } = req.body;
  if (!estadoCaja.abierta) return res.status(400).json({ success: false, message: "Caja cerrada" });
  
  estadoCaja.ventasTotales += Number(totalVenta);
  
  // Guardamos la transacción en el historial general
  historialTransacciones.push({
    id: Date.now(),
    cajeroId,
    nombreCajero,
    total: Number(totalVenta),
    fecha: new Date().toLocaleString()
  });

  res.json({ success: true });
});

app.post('/api/caja/movimiento', (req, res) => {
  const { tipo, monto, motivo } = req.body;
  if (!estadoCaja.abierta) return res.status(400).json({ success: false, message: "La caja está cerrada." });
  const nuevoMovimiento = { id: Date.now(), tipo, monto: Number(monto), motivo, fecha: new Date().toLocaleString() };
  estadoCaja.movimientos.push(nuevoMovimiento);
  res.json({ success: true, message: `Movimiento registrado`, movimiento: nuevoMovimiento });
});

app.post('/api/caja/cerrar', (req, res) => {
  const { efectivoDeclarado } = req.body;
  let ingresosExtra = 0; let egresosExtra = 0;
  estadoCaja.movimientos.forEach(mov => { if (mov.tipo === 'INGRESO') ingresosExtra += mov.monto; if (mov.tipo === 'EGRESO') egresosExtra += mov.monto; });
  const totalEsperado = estadoCaja.saldoInicial + estadoCaja.ventasTotales + ingresosExtra - egresosExtra;
  const diferencia = Number(efectivoDeclarado) - totalEsperado;
  const resumen = { saldoInicial: estadoCaja.saldoInicial, ventasTotales: estadoCaja.ventasTotales, totalEsperado, efectivoDeclarado: Number(efectivoDeclarado), diferencia };
  estadoCaja = { abierta: false, saldoInicial: 0, cajeroId: null, nombreCajero: "", movimientos: [], ventasTotales: 0 };
  res.json({ success: true, message: "Caja cerrada", resumen });
});

// NUEVO ENDPOINT: Dashboard de Métricas[cite: 3]
app.get('/api/dashboard/metricas', (req, res) => {
  const metricas = {};
  
  historialTransacciones.forEach(t => {
    if (!metricas[t.nombreCajero]) {
      metricas[t.nombreCajero] = { cantidad: 0, totalVendido: 0 };
    }
    metricas[t.nombreCajero].cantidad += 1;
    metricas[t.nombreCajero].totalVendido += t.total;
  });

  const resultados = Object.keys(metricas).map(nombre => ({
    nombre,
    cantidad: metricas[nombre].cantidad,
    totalVendido: metricas[nombre].totalVendido
  })).sort((a, b) => b.cantidad - a.cantidad); // Ordenar de mayor a menor productividad[cite: 3]

  res.json(resultados);
});

// Endpoint para buscar productos (US-VEN-01 y US-VEN-02)
app.get('/api/productos', (req, res) => {
  const { query } = req.query;
  
  if (!query) {
    return res.json(inventario);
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