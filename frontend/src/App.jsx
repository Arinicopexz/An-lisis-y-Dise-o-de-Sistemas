import { useState } from 'react'

function App() {
  const [query, setQuery] = useState('')
  const [productos, setProductos] = useState([])
  const [carrito, setCarrito] = useState([]) // Nuevo estado para el ticket

  // Función de búsqueda
  const buscarProducto = async () => {
    try {
      const respuesta = await fetch(`http://localhost:3000/api/productos?query=${query}`)
      const data = await respuesta.json()
      setProductos(data)
    } catch (error) {
      console.error("Error buscando el producto:", error)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') buscarProducto()
  }

  // Agregar producto al carrito sumando cantidades
  const agregarAlCarrito = (producto) => {
    const itemExistente = carrito.find(item => item.id === producto.id);
    if (itemExistente) {
      setCarrito(carrito.map(item => 
        item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  }

  // Calcular el total a pagar
  const calcularTotal = () => {
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0).toFixed(2);
  }

  // Simular el cobro y limpiar la caja
  const procesarPago = () => {
    if (carrito.length === 0) return alert("El ticket está vacío.");
    
    alert(` ¡Venta confirmada por $${calcularTotal()}! \nImprimiendo ticket...`);
    
    // Limpiamos la pantalla para el siguiente cliente
    setCarrito([]); 
    setQuery('');
    setProductos([]);
  }

  return (
    <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto', display: 'flex', gap: '30px' }}>
      
      {/* --- SECCIÓN IZQUIERDA: BÚSQUEDA --- */}
      <div style={{ flex: 1 }}>
        <h2 style={{ color: '#2f5597', borderBottom: '2px solid #2f5597', paddingBottom: '10px' }}>
          🛒 Buscar Productos
        </h2>
        
        <div style={{ margin: '20px 0', display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="Código o nombre..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ padding: '12px', flexGrow: 1, fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
          />
          <button 
            onClick={buscarProducto} 
            style={{ padding: '12px 24px', backgroundColor: '#2f5597', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', cursor: 'pointer' }}>
            Buscar
          </button>
        </div>

        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Producto</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Precio</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((prod) => (
              <tr key={prod.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{prod.nombre} <br/><small style={{color: '#666'}}>Cód: {prod.codigo}</small></td>
                <td style={{ padding: '12px', color: '#28a745', fontWeight: 'bold' }}>${prod.precio.toFixed(2)}</td>
                <td style={{ padding: '12px' }}>
                  <button 
                    onClick={() => agregarAlCarrito(prod)} 
                    style={{ padding: '8px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                    + Agregar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- SECCIÓN DERECHA: TICKET DE VENTA --- */}
      <div style={{ width: '350px', backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6', height: 'fit-content' }}>
        <h2 style={{ color: '#d32f2f', marginTop: 0, borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>
          🧾 Ticket de Venta
        </h2>
        
        <ul style={{ listStyle: 'none', padding: 0, minHeight: '200px' }}>
          {carrito.length === 0 ? <li style={{ color: '#6c757d', textAlign: 'center', marginTop: '50px' }}>Sin productos...</li> : 
            carrito.map(item => (
              <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px dashed #ccc', paddingBottom: '5px' }}>
                <span><strong>{item.cantidad}x</strong> {item.nombre}</span>
                <strong>${(item.precio * item.cantidad).toFixed(2)}</strong>
              </li>
            ))
          }
        </ul>

        <div style={{ borderTop: '2px solid #333', paddingTop: '15px', marginTop: '15px', fontSize: '22px', display: 'flex', justifyContent: 'space-between' }}>
          <strong>TOTAL:</strong>
          <strong style={{ color: '#d32f2f' }}>${calcularTotal()}</strong>
        </div>

        <button 
          onClick={procesarPago}
          style={{ width: '100%', padding: '15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', fontSize: '18px', fontWeight: 'bold', marginTop: '20px', cursor: 'pointer' }}>
           Confirmar y Cobrar
        </button>
      </div>

    </div>
  )
}

export default App