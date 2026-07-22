// src/utils.js
export const calcularTotal = (carrito) => {
  return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
};