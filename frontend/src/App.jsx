import { useState, useEffect } from 'react'

function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorLogin, setErrorLogin] = useState('')

  // --- ESTADOS DE CAJA (Sprint 2 - US-CAJ-01) ---
  const [cajaAbierta, setCajaAbierta] = useState(false)
  const [saldoInicial, setSaldoInicial] = useState('')
  
  const [query, setQuery] = useState('')
  const [productos, setProductos] = useState([])
  const [carrito, setCarrito] = useState([])

  // Comprobar si la caja ya estaba abierta al iniciar sesión
  const verificarEstadoCaja = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/caja/estado')
      const data = await res.json()
      setCajaAbierta(data.abierta)
    } catch (error) {
      console.error("Error al verificar la caja:", error)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const respuesta = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await respuesta.json();
      if (data.success) {
        setUsuarioLogueado(data);
        setErrorLogin('');
        verificarEstadoCaja(); // Verificamos la caja al entrar
      } else {
        setErrorLogin(data.message);
      }
    } catch (error) {
      setErrorLogin("Error al conectar con el servidor.");
    }
  }

  const abrirCaja = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/caja/abrir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          saldoInicial, 
          cajeroId: usuarioLogueado.id, 
          nombreCajero: usuarioLogueado.nombre 
        })
      });
      const data = await res.json();
      if (data.success) setCajaAbierta(true);
    } catch (error) {
      console.error("Error al abrir la caja", error);
    }
  }

  const cerrarCaja = async () => {
    if(window.confirm("¿Estás seguro de que deseas CERRAR la caja y finalizar el turno?")) {
      await fetch('http://localhost:3000/api/caja/cerrar', { method: 'POST' });
      setCajaAbierta(false);
      setUsuarioLogueado(null);
      setCarrito([]);
    }
  }

  const cerrarSesion = () => {
    setUsuarioLogueado(null);
    setUsername('');
    setPassword('');
    setCarrito([]);
  }

  // --- FUNCIONES DE VENTAS ---
  const buscarProducto = async () => {
    const respuesta = await fetch(`http://localhost:3000/api/productos?query=${query}`)
    const data = await respuesta.json()
    setProductos(data)
  }

  const agregarAlCarrito = (producto) => {
    const itemExistente = carrito.find(item => item.id === producto.id);
    if (itemExistente) {
      setCarrito(carrito.map(item => item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  }

  const calcularTotal = () => carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0).toFixed(2);

  const procesarPago = () => {
    if (carrito.length === 0) return alert("El ticket está vacío.");
    alert(`✅ ¡Venta confirmada por $${calcularTotal()}! \nImprimiendo ticket...`);
    setCarrito([]); setQuery(''); setProductos([]);
  }

  // --- 1. PANTALLA DE LOGIN ---
  if (!usuarioLogueado) {
    return (
      <div style={{ padding: '40px', maxWidth: '350px', margin: '100px auto', backgroundColor: '#f8f9fa', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: '#2f5597', textAlign: 'center', marginBottom: '20px' }}>🔐 Acceso al Sistema</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="text" placeholder="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} style={{ padding: '12px', borderRadius: '4px', border: '1px solid #ccc' }} required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '12px', borderRadius: '4px', border: '1px solid #ccc' }} required />
          <button type="submit" style={{ padding: '12px', backgroundColor: '#2f5597', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Iniciar Sesión</button>
        </form>
        {errorLogin && <p style={{ color: '#d32f2f', textAlign: 'center', marginTop: '15px' }}>{errorLogin}</p>}
      </div>
    )
  }

  // --- 2. PANTALLA DE APERTURA DE CAJA (Si está cerrada) ---
  if (!cajaAbierta) {
    return (
      <div style={{ padding: '40px', maxWidth: '400px', margin: '100px auto', backgroundColor: '#fff3cd', borderRadius: '8px', border: '1px solid #ffeeba', textAlign: 'center' }}>
        <h2 style={{ color: '#856404' }}>⚠️ La caja está cerrada</h2>
        {usuarioLogueado.rol === 'Cajero Líder' ? (
          <form onSubmit={abrirCaja} style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <p style={{ margin: 0, color: '#666' }}>Ingrese el monto base para iniciar el turno:</p>
            <input type="number" step="0.01" placeholder="Ej. 50.00" value={saldoInicial} onChange={(e) => setSaldoInicial(e.target.value)} style={{ padding: '12px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '18px', textAlign: 'center' }} required />
            <button type="submit" style={{ padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>💰 Abrir Caja</button>
          </form>
        ) : (
          <p style={{ marginTop: '20px', color: '#856404' }}>Solo un <strong>Cajero Líder</strong> puede realizar la apertura. Comunícate con tu supervisor.</p>
        )}
        <button onClick={cerrarSesion} style={{ marginTop: '20px', padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Salir del sistema</button>
      </div>
    )
  }

  // --- 3. PANTALLA PRINCIPAL (Caja Abierta) ---
  return (
    <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto', display: 'flex', gap: '30px' }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #2f5597', paddingBottom: '10px' }}>
          <h2 style={{ color: '#2f5597', margin: 0 }}>🛒 Buscar Productos</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ textAlign: 'right' }}>
              <span style={{ display: 'block', fontWeight: 'bold', fontSize: '14px' }}>{usuarioLogueado.nombre}</span>
              <span style={{ display: 'block', color: '#6c757d', fontSize: '12px' }}>{usuarioLogueado.rol}</span>
            </div>
            {usuarioLogueado.rol === 'Cajero Líder' && (
              <button onClick={cerrarCaja} style={{ padding: '8px 12px', backgroundColor: '#ffc107', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Cerrar Turno</button>
            )}
            <button onClick={cerrarSesion} style={{ padding: '8px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Salir</button>
          </div>
        </div>
        <div style={{ margin: '20px 0', display: 'flex', gap: '10px' }}>
          <input type="text" placeholder="Código o nombre..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ padding: '12px', flexGrow: 1, fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }} />
          <button onClick={buscarProducto} style={{ padding: '12px 24px', backgroundColor: '#2f5597', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', cursor: 'pointer' }}>Buscar</button>
        </div>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}><th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Producto</th><th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Precio</th><th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Acción</th></tr>
          </thead>
          <tbody>
            {productos.map((prod) => (
              <tr key={prod.id} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '12px' }}>{prod.nombre} <br/><small style={{color: '#666'}}>Cód: {prod.codigo}</small></td><td style={{ padding: '12px', color: '#28a745', fontWeight: 'bold' }}>${prod.precio.toFixed(2)}</td><td style={{ padding: '12px' }}><button onClick={() => agregarAlCarrito(prod)} style={{ padding: '8px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>+ Agregar</button></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ width: '350px', backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6', height: 'fit-content' }}>
        <h2 style={{ color: '#d32f2f', marginTop: 0, borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>🧾 Ticket de Venta</h2>
        <ul style={{ listStyle: 'none', padding: 0, minHeight: '200px' }}>
          {carrito.length === 0 ? <li style={{ color: '#6c757d', textAlign: 'center', marginTop: '50px' }}>Sin productos...</li> : carrito.map(item => (<li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px dashed #ccc', paddingBottom: '5px' }}><span><strong>{item.cantidad}x</strong> {item.nombre}</span><strong>${(item.precio * item.cantidad).toFixed(2)}</strong></li>))}
        </ul>
        <div style={{ borderTop: '2px solid #333', paddingTop: '15px', marginTop: '15px', fontSize: '22px', display: 'flex', justifyContent: 'space-between' }}><strong>TOTAL:</strong><strong style={{ color: '#d32f2f' }}>${calcularTotal()}</strong></div>
        <button onClick={procesarPago} style={{ width: '100%', padding: '15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', fontSize: '18px', fontWeight: 'bold', marginTop: '20px', cursor: 'pointer' }}>💵 Confirmar y Cobrar</button>
      </div>
    </div>
  )
}

export default App