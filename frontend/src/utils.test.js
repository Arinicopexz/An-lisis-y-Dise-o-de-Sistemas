// src/utils.test.js
import { calcularTotal } from './utils';

test('calcula correctamente el total del carrito', () => {
  // 1. Arrange (Preparar)
  const carritoFalso = [
    { id: 1, nombre: 'Leche', precio: 1.00, cantidad: 2 },
    { id: 2, nombre: 'Pan', precio: 0.50, cantidad: 4 }
  ];

  // 2. Act (Actuar)
  const resultado = calcularTotal(carritoFalso);

  // 3. Assert (Afirmar)
  expect(resultado).toBe(4.00); 
});