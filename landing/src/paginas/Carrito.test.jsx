import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';
import { CATEGORIAS, catalogo, fragancia, instalarFetch } from '../test/ayudas.jsx';

const A = fragancia('CAB-001', 'ASAD LATTAFA');
const B = fragancia('CAB-002', '212 MEN NYC', 'Caballero', 'Agotado');

function conPrecio(producto, precio) {
  return { ...producto, presentaciones: [{ ...producto.presentaciones[0], precio }] };
}

function montar(ruta, rutas = {}) {
  window.history.replaceState(null, '', ruta);
  instalarFetch({
    '/api/publico/contacto': () => ({ whatsapp: '573233278897' }),
    '/api/publico/categorias': () => CATEGORIAS,
    '/api/publico/catalogo': () => catalogo([A, B]),
    '/api/publico/catalogo/CAB-001': () => ({ fragancia: conPrecio(A, 25000) }),
    '/api/publico/catalogo/CAB-002': () => ({ fragancia: B }),
    ...rutas,
  });
  return render(<App />);
}

afterEach(() => localStorage.removeItem('morazul.carrito.v1'));

describe('Carrito de la landing', () => {
  it('agrega desde el catálogo y la ficha, actualiza cantidades y restaura el pedido', async () => {
    const usuario = userEvent.setup();
    const app = montar('/catalogo');
    await usuario.click(await screen.findByRole('button', { name: 'Agregar ASAD LATTAFA al carrito' }));
    expect(screen.queryByRole('button', { name: 'Agregar 212 MEN NYC al carrito' })).not.toBeInTheDocument();

    await usuario.click(screen.getByRole('link', { name: 'Ver detalle de ASAD LATTAFA' }));
    await usuario.click(await screen.findByRole('button', { name: 'Agregar ASAD LATTAFA al carrito' }));
    await usuario.click(screen.getByRole('link', { name: 'Carrito (2)' }));
    const resumen = await screen.findByRole('complementary', { name: 'Resumen del pedido' });
    expect(within(resumen).getByText('$ 50.000')).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Aumentar cantidad de ASAD LATTAFA' }));
    expect(within(resumen).getByText('$ 75.000')).toBeInTheDocument();
    const consulta = within(resumen).getByRole('link', { name: /Consultar pedido por WhatsApp/ });
    expect(new URL(consulta.href).searchParams.get('text')).toContain('3 × ASAD LATTAFA (30 ml)');
    await usuario.click(screen.getByRole('button', { name: 'Reducir cantidad de ASAD LATTAFA' }));

    app.unmount();
    montar('/carrito');
    expect(await screen.findByRole('link', { name: 'Carrito (2)' })).toBeInTheDocument();
    expect(within(await screen.findByRole('complementary')).getByText('$ 50.000')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Quitar ASAD LATTAFA del carrito' }));
    expect(screen.getByText('Tu carrito está vacío.')).toBeInTheDocument();
  });

  it('marca productos agotados y retirados antes de continuar con el pedido', async () => {
    localStorage.setItem('morazul.carrito.v1', JSON.stringify({ 'CAB-001': 1, 'CAB-002': 1, 'CAB-003': 1 }));
    montar('/carrito');
    expect(await screen.findAllByText('Ya no está disponible.')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /Consultar pedido por WhatsApp/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar 212 MEN NYC del carrito' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Quitar CAB-003 del carrito' }));
    expect(await screen.findByRole('link', { name: /Consultar pedido por WhatsApp/ })).toBeInTheDocument();
  });
});
