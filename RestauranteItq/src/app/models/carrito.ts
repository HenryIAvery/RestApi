import { plato } from './plato';

// Una línea del carrito: qué plato y cuántos
export interface ItemCarrito {
  plato: plato;
  cantidad: number;
}