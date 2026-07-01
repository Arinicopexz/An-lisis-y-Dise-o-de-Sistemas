import { useState } from 'react'

function App() {
  const [query, setQuery] = useState('')
  const [productos, setProductos] = useState([])

  const buscarProducto = async () => {
    try {
      // Llamada a nuestra API local en Node.js
      const respuesta = await fetch(`http://localhost:3000/api/productos?query=${query}`)
      const data = await respuesta.json()
      setProductos(data)
    } catch (error) {
      console.error("Error buscando el producto:", error)
    }
  }

  // Permite buscar presionando la tecla Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') buscarProducto()
  }

  return (
    <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ color: '#7e7e7e', borderBottom: '2px solid #979797', paddingBottom: '10px' }}>
        🛒 Caja - Micromercado
      </h2>
      
      <div style={{ margin: '20px 0', display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Escanear código de barras o escribir nombre..." 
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

      <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8f9fa' }}>
            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Código</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Nombre del Producto</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Precio Unit.</th>
            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>Stock Disponible</th>
          </tr>
        </thead>
        <tbody>
          {productos.length > 0 ? (
            productos.map((prod) => (
              <tr key={prod.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}><strong>{prod.codigo}</strong></td>
                <td style={{ padding: '12px' }}>{prod.nombre}</td>
                <td style={{ padding: '12px', color: '#28a745', fontWeight: 'bold' }}>${prod.precio.toFixed(2)}</td>
                <td style={{ padding: '12px' }}>{prod.stock} und.</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                No hay productos cargados en pantalla. Use el buscador.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default App