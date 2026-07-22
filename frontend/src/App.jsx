import { useState, useEffect } from 'react'
import { COLORS, SPACING, STYLES } from './styles/theme'
import { calcularTotal } from './utils';

function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorLogin, setErrorLogin] = useState('')

  const [cajaAbierta, setCajaAbierta] = useState(false)
  const [saldoInicial, setSaldoInicial] = useState('')
  
  const [mostrarFormMovimiento, setMostrarFormMovimiento] = useState(false)
  const [tipoMovimiento, setTipoMovimiento] = useState('EGRESO')
  const [montoMovimiento, setMontoMovimiento] = useState('')
  const [motivoMovimiento, setMotivoMovimiento] = useState('')

  const [mostrarModalCierre, setMostrarModalCierre] = useState(false)
  const [efectivoDeclarado, setEfectivoDeclarado] = useState('')

  // NUEVOS ESTADOS PARA EL DASHBOARD
  const [vistaActual, setVistaActual] = useState('POS') // 'POS' o 'DASHBOARD'
  const [metricas, setMetricas] = useState([])
  const [hipotesisTexto, setHipotesisTexto] = useState('El Cajero Base procesa transacciones de menor valor pero con mayor frecuencia, debido al tipo de productos rápidos en horario matutino.')
  const [conclusionTexto, setConclusionTexto] = useState('El flujo de atención es adecuado. Se requiere optimizar el tiempo de facturación en caja rápida para mantener la productividad.')

  const [query, setQuery] = useState('')
  const [productos, setProductos] = useState([])
  const [carrito, setCarrito] = useState([])

  const verificarEstadoCaja = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/caja/estado')
      const data = await res.json()
      setCajaAbierta(data.abierta)
    } catch (error) { console.error(error) }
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
        verificarEstadoCaja();
      } else { setErrorLogin(data.message); }
    } catch (error) { setErrorLogin("Error de conexión."); }
  }

  const abrirCaja = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/caja/abrir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saldoInicial, cajeroId: usuarioLogueado.id, nombreCajero: usuarioLogueado.nombre })
      });
      const data = await res.json();
      if (data.success) setCajaAbierta(true);
    } catch (error) { console.error(error); }
  }

  const iniciarCierre = () => setMostrarModalCierre(true);

  const procesarCierre = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/caja/cerrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ efectivoDeclarado })
      });
      const data = await res.json();
      if (data.success) {
        const { totalEsperado, efectivoDeclarado: declarado, diferencia } = data.resumen;
        let msg = `REPORTE DE CIERRE\nEsperado: $${totalEsperado.toFixed(2)}\nDeclarado: $${declarado.toFixed(2)}\n\nRESULTADO: ${diferencia === 0 ? 'CUADRE PERFECTO' : diferencia > 0 ? 'SOBRANTE' : 'FALTANTE'} ($${Math.abs(diferencia).toFixed(2)})`;
        alert(msg);
        setCajaAbierta(false); setUsuarioLogueado(null); setCarrito([]); setMostrarModalCierre(false); setEfectivoDeclarado(''); setVistaActual('POS');
      }
    } catch (error) { console.error(error); }
  }

  const cerrarSesion = () => { setUsuarioLogueado(null); setUsername(''); setPassword(''); setCarrito([]); setVistaActual('POS'); }

  const registrarMovimiento = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/caja/movimiento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: tipoMovimiento, monto: montoMovimiento, motivo: motivoMovimiento })
      });
      if ((await res.json()).success) {
        alert(`MOVIMIENTO REGISTRADO\nTipo: ${tipoMovimiento}\nMonto: $${montoMovimiento}`);
        setMostrarFormMovimiento(false); setMontoMovimiento(''); setMotivoMovimiento('');
      }
    } catch (error) { console.error(error); }
  }

  const buscarProducto = async () => {
    const res = await fetch(`http://localhost:3000/api/productos?query=${query}`);
    setProductos(await res.json());
  }

  const agregarAlCarrito = (producto) => {
    const item = carrito.find(i => i.id === producto.id);
    if (item) setCarrito(carrito.map(i => i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i));
    else setCarrito([...carrito, { ...producto, cantidad: 1 }]);
  }

  const procesarPago = async () => {
    if (carrito.length === 0) return alert("Ticket vacío.");
    try {
      await fetch('http://localhost:3000/api/caja/venta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // CORRECCIÓN 1: Se pasa 'carrito' y se formatea el resultado
        body: JSON.stringify({ totalVenta: calcularTotal(carrito).toFixed(2), cajeroId: usuarioLogueado.id, nombreCajero: usuarioLogueado.nombre })
      });
      window.print();
      setTimeout(() => { setCarrito([]); setQuery(''); setProductos([]); }, 1500);
    } catch (error) { console.error(error); }
  }

  // NUEVO: Función para cargar métricas y cambiar vista
  const cargarDashboard = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/dashboard/metricas');
      setMetricas(await res.json());
      setVistaActual('DASHBOARD');
    } catch (error) { console.error("Error al cargar métricas", error); }
  }

  if (!usuarioLogueado) {
    return (
      <div style={{ padding: SPACING.xxl, maxWidth: '350px', margin: '100px auto', ...STYLES.card, fontFamily: 'Arial, sans-serif' }}>
        <h2 style={STYLES.h2}>ACCESO</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: SPACING.large }}>
          <input type="text" placeholder="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} style={STYLES.input} required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} style={STYLES.input} required />
          <button type="submit" style={STYLES.buttonPrimary}>Entrar</button>
        </form>
        {errorLogin && <p style={STYLES.error}>{errorLogin}</p>}
      </div>
    )
  }

  if (!cajaAbierta && vistaActual === 'POS') {
    return (
      <div style={{ padding: SPACING.xxl, maxWidth: '400px', margin: '100px auto', ...STYLES.card, textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
        <h2 style={{ color: COLORS.primary, fontWeight: 'normal', letterSpacing: '1px' }}>CAJA CERRADA</h2>
        {usuarioLogueado.rol === 'Cajero Líder' ? (
          <form onSubmit={abrirCaja} style={{ marginTop: SPACING.xl, display: 'flex', flexDirection: 'column', gap: SPACING.large }}>
            <input type="number" step="0.01" placeholder="Fondo Inicial (Ej. 50.00)" value={saldoInicial} onChange={(e) => setSaldoInicial(e.target.value)} style={{...STYLES.input, textAlign: 'center', fontSize: '18px'}} required />
            <button type="submit" style={STYLES.buttonPrimary}>Abrir Caja</button>
          </form>
        ) : (
          <p style={{ margin: `${SPACING.xl} 0`, borderTop: '1px solid #eee', borderBottom: '1px solid #eee', padding: `${SPACING.large} 0` }}>Requiere Cajero Líder para apertura.</p>
        )}
        <button onClick={cerrarSesion} style={{...STYLES.buttonSecondary, marginTop: SPACING.large, width: '100%'}}>Salir del Sistema</button>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: COLORS.backgroundPage, minHeight: '100vh', padding: SPACING.xl, fontFamily: 'Arial, sans-serif', maxWidth: '1100px', margin: '0 auto', display: 'flex', gap: SPACING.xxl, color: COLORS.text }}>
      <style>{`
        @media print { body * { visibility: hidden; } #zona-ticket, #zona-ticket * { visibility: visible; } #zona-ticket { position: absolute; left: 0; top: 0; width: 100%; border: none !important; margin: 0; padding: 0; } .ocultar-imprimir { display: none !important; } }
        body { background-color: ${COLORS.backgroundPage}; margin: 0; padding: 0; }
      `}</style>

      {mostrarModalCierre && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: COLORS.secondary, padding: SPACING.xxl, width: '400px', border: `1px solid ${COLORS.border}` }}>
            <h3 style={STYLES.h3}>Cierre de Turno</h3>
            <p style={{ marginBottom: SPACING.xl }}>Ingrese el monto total en efectivo.</p>
            <form onSubmit={procesarCierre} style={{ display: 'flex', flexDirection: 'column', gap: SPACING.large }}>
              <input type="number" step="0.01" placeholder="Efectivo Declarado" value={efectivoDeclarado} onChange={(e) => setEfectivoDeclarado(e.target.value)} style={{...STYLES.input, fontSize: '18px', textAlign: 'center'}} required />
              <div style={{ display: 'flex', gap: SPACING.medium }}>
                <button type="button" onClick={() => setMostrarModalCierre(false)} style={{...STYLES.buttonSecondary, flex: 1}}>Cancelar</button>
                <button type="submit" style={{...STYLES.buttonPrimary, flex: 1}}>Auditar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HEADER GLOBAL */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="ocultar-imprimir" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `3px solid ${COLORS.border}`, paddingBottom: SPACING.medium, marginBottom: SPACING.xxl }}>
          <h2 style={STYLES.h2Header}>{vistaActual === 'POS' ? 'Punto de Venta' : 'Dashboard de Productividad'}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: SPACING.medium }}>
            <div style={{ textAlign: 'right', borderRight: `1px solid ${COLORS.border}`, paddingRight: SPACING.medium }}>
              <span style={{ display: 'block', fontWeight: 'bold' }}>{usuarioLogueado.nombre}</span>
              <span style={{ display: 'block', fontSize: '12px', color: COLORS.textLight }}>{usuarioLogueado.rol}</span>
            </div>
            
            {usuarioLogueado.rol === 'Cajero Líder' && vistaActual === 'POS' && (
              <>
                <button onClick={cargarDashboard} style={STYLES.buttonSecondary}>Métricas</button>
                <button onClick={() => setMostrarFormMovimiento(!mostrarFormMovimiento)} style={STYLES.buttonSecondary}>Movimiento</button>
                <button onClick={iniciarCierre} style={{...STYLES.buttonSecondary, backgroundColor: COLORS.primary, color: COLORS.secondary}}>Cerrar Turno</button>
              </>
            )}
            
            {vistaActual === 'DASHBOARD' && (
              <button onClick={() => setVistaActual('POS')} style={{...STYLES.buttonSecondary, backgroundColor: COLORS.primary, color: COLORS.secondary}}>Volver a POS</button>
            )}

            <button onClick={cerrarSesion} style={STYLES.buttonSecondary}>Salir</button>
          </div>
        </div>

        {/* VISTA DASHBOARD */}
        {vistaActual === 'DASHBOARD' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: SPACING.xxl }}>
            <div style={{ ...STYLES.card, padding: SPACING.xxl }}>
              <h3 style={STYLES.h3}>Transacciones por Usuario (RF03)</h3>
              <div style={{ marginTop: SPACING.xl, display: 'flex', flexDirection: 'column', gap: SPACING.medium }}>
                {metricas.map((m, index) => {
                  const maxCantidad = Math.max(...metricas.map(x => x.cantidad));
                  const porcentaje = (m.cantidad / maxCantidad) * 100;
                  return (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: SPACING.medium }}>
                      <div style={{ width: '150px', fontWeight: 'bold', fontSize: '14px' }}>{m.nombre}</div>
                      <div style={{ flex: 1, backgroundColor: '#f0f0f0', height: '20px', position: 'relative' }}>
                        <div style={{ width: `${porcentaje}%`, backgroundColor: COLORS.primary, height: '100%' }}></div>
                      </div>
                      <div style={{ width: '100px', textAlign: 'right', fontSize: '14px' }}>{m.cantidad} transacciones</div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{ ...STYLES.card, padding: SPACING.xxl }}>
              <h4 style={STYLES.h4}>Análisis de Datos</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: SPACING.large }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: SPACING.small }}>Hipótesis:</label>
                  <textarea value={hipotesisTexto} onChange={(e) => setHipotesisTexto(e.target.value)} style={{...STYLES.input, minHeight: '60px', fontFamily: 'Arial'}} />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: SPACING.small }}>Conclusión:</label>
                  <textarea value={conclusionTexto} onChange={(e) => setConclusionTexto(e.target.value)} style={{...STYLES.input, minHeight: '60px', fontFamily: 'Arial'}} />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* VISTA POS ORIGINAL */
          <div style={{ display: 'flex', gap: SPACING.xxl }}>
            <div className="ocultar-imprimir" style={{ flex: 1 }}>
              {mostrarFormMovimiento && (
                <div style={{ backgroundColor: COLORS.secondary, padding: SPACING.large, marginBottom: SPACING.large, border: `1px solid ${COLORS.border}` }}>
                  <h4 style={STYLES.h4}>Registrar Movimiento Manual</h4>
                  <form onSubmit={registrarMovimiento} style={{ display: 'flex', gap: SPACING.medium, alignItems: 'stretch' }}>
                    <select value={tipoMovimiento} onChange={(e) => setTipoMovimiento(e.target.value)} style={{ padding: '10px', border: `1px solid ${COLORS.border}`, outline: 'none', backgroundColor: COLORS.secondary }}>
                      <option value="INGRESO">Ingreso</option>
                      <option value="EGRESO">Egreso</option>
                    </select>
                    <input type="number" step="0.01" placeholder="Monto" value={montoMovimiento} onChange={(e) => setMontoMovimiento(e.target.value)} style={{...STYLES.input, width: '120px'}} required />
                    <input type="text" placeholder="Justificación" value={motivoMovimiento} onChange={(e) => setMotivoMovimiento(e.target.value)} style={{...STYLES.input, flexGrow: 1}} required />
                    <button type="submit" style={{...STYLES.buttonPrimary, padding: '0 20px'}}>Guardar</button>
                  </form>
                </div>
              )}

              <div style={{ marginBottom: SPACING.xl, display: 'flex', gap: SPACING.medium }}>
                <input type="text" placeholder="Buscar por nombre o código..." value={query} onChange={(e) => setQuery(e.target.value)} style={STYLES.input} />
                <button onClick={buscarProducto} style={STYLES.buttonPrimary}>Buscar</button>
              </div>
              
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', borderTop: `1px solid ${COLORS.border}` }}>
                <thead>
                  <tr>
                    <th style={{ padding: '15px 10px', borderBottom: `2px solid ${COLORS.border}` }}>Producto</th>
                    <th style={{ padding: '15px 10px', borderBottom: `2px solid ${COLORS.border}` }}>Precio</th>
                    <th style={{ padding: '15px 10px', borderBottom: `2px solid ${COLORS.border}` }}></th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((prod) => (
                    <tr key={prod.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '15px 10px' }}>{prod.nombre} <br/><small style={{color: COLORS.textLight}}>Cód: {prod.codigo}</small></td>
                      <td style={{ padding: '15px 10px', fontWeight: 'bold' }}>${prod.precio.toFixed(2)}</td>
                      <td style={{ padding: '15px 10px', textAlign: 'right' }}>
                        <button onClick={() => agregarAlCarrito(prod)} style={STYLES.buttonSecondary}>Agregar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div id="zona-ticket" style={{ width: '320px', backgroundColor: COLORS.secondary, padding: '25px', border: `2px solid ${COLORS.border}`, height: 'fit-content' }}>
              <div style={{ textAlign: 'center', marginBottom: '25px', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: SPACING.medium }}>
                <h3 style={STYLES.h3}>RECIBO</h3>
                <small style={{ color: COLORS.text }}>Cajero: {usuarioLogueado.nombre}</small>
              </div>
              
              <ul style={{ listStyle: 'none', padding: 0, minHeight: '200px' }}>
                {carrito.length === 0 ? (
                  <li className="ocultar-imprimir" style={{ color: '#999', textAlign: 'center', marginTop: '50px', fontStyle: 'italic' }}>Sin productos</li>
                ) : (
                  carrito.map(item => (
                    <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: SPACING.medium, fontSize: '14px' }}>
                      <span>{item.cantidad} x {item.nombre}</span>
                      <strong>${(item.precio * item.cantidad).toFixed(2)}</strong>
                    </li>
                  ))
                )}
              </ul>
              
              <div style={{ borderTop: `2px solid ${COLORS.border}`, paddingTop: SPACING.medium, marginTop: SPACING.medium, fontSize: '20px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                <span>TOTAL:</span>
                {/* CORRECCIÓN 2: Se pasa 'carrito' y se formatea el resultado */}
                <span>${calcularTotal(carrito).toFixed(2)}</span>
              </div>

              <button className="ocultar-imprimir" onClick={procesarPago} style={{...STYLES.buttonPrimary, width: '100%', marginTop: SPACING.xl, padding: '15px'}}>
                COBRAR E IMPRIMIR
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App