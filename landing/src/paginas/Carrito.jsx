import { Link } from 'react-router-dom';
import { obtener } from '../api/cliente.js';
import BotonWhatsApp from '../componentes/BotonWhatsApp.jsx';
import { Cargando, ErrorCarga, Vacio } from '../componentes/Estados.jsx';
import FotoProducto from '../componentes/FotoProducto.jsx';
import { useCarrito } from '../util/CarritoContext.jsx';
import { pesos } from '../util/formato.js';
import { useCarga, useTitulo } from '../util/ganchos.js';

async function cargarFragancia(codigo) {
  try {
    const { fragancia } = await obtener(`/api/publico/catalogo/${encodeURIComponent(codigo)}`);
    return [codigo, fragancia];
  } catch (error) {
    if (error.estado === 404) return [codigo, null];
    throw error;
  }
}

export default function Carrito() {
  useTitulo('Carrito');
  const { cantidades, cambiarCantidad } = useCarrito();
  const codigos = Object.keys(cantidades).join(',');
  const { datos, cargando, error, recargar } = useCarga(
    async () => Object.fromEntries(await Promise.all(codigos ? codigos.split(',').map(cargarFragancia) : [])),
    [codigos]
  );

  const items = Object.entries(cantidades).map(([codigo, cantidad]) => {
    const fragancia = datos?.[codigo];
    const producto = fragancia?.presentaciones[0];
    const disponible = Boolean(producto && producto.disponibilidad !== 'Agotado' && producto.precio != null);
    return { codigo, cantidad, fragancia, producto, disponible };
  });
  const seleccion = items.filter((item) => item.disponible);
  const subtotal = seleccion.reduce((total, item) => total + item.cantidad * Number(item.producto.precio), 0);
  const mensaje = [
    'Hola, quiero consultar este pedido en Morazul:',
    ...seleccion.map(({ fragancia, cantidad, producto }) => `• ${cantidad} × ${fragancia.nombre} (${producto.presentacion_ml} ml)`),
    `Subtotal de productos: ${pesos(subtotal)}`,
    '¿Me confirmas las cantidades y el costo de entrega?',
  ].join('\n');

  return (
    <div className="pagina">
      <h1 className="titulo-pagina">Carrito</h1>
      {!codigos ? (
        <Vacio>
          <p>Tu carrito está vacío.</p>
          <Link className="boton boton--primario" to="/catalogo">Explorar catálogo</Link>
        </Vacio>
      ) : error ? (
        <>
          <ErrorCarga error={error} onReintentar={recargar} />
          <ul className="carrito-lista">
            {items.map(({ codigo, cantidad }) => (
              <li className="carrito-item" key={codigo}>
                <span>{codigo} · {cantidad} {cantidad === 1 ? 'unidad' : 'unidades'}</span>
                <button type="button" className="enlace" onClick={() => cambiarCantidad(codigo, 0)} aria-label={`Quitar ${codigo} del carrito`}>Quitar</button>
              </li>
            ))}
          </ul>
        </>
      ) : cargando ? (
        <Cargando texto="Consultando precios y disponibilidad…" />
      ) : (
        <div className="carrito">
          <ul className="carrito-lista">
            {items.map(({ codigo, fragancia, producto, cantidad, disponible }) => {
              const nombre = fragancia?.nombre ?? codigo;
              return (
                <li className="carrito-item" key={codigo}>
                  {fragancia && <FotoProducto codigo={codigo} src={fragancia.imagen_url} />}
                  <div className="carrito-item__datos">
                    {fragancia ? (
                      <Link className="enlace" to={`/producto/${codigo}`}>{nombre}</Link>
                    ) : (
                      <strong>{nombre}</strong>
                    )}
                    {disponible ? (
                      <p className="pequeno tenue">{producto.presentacion_ml} ml · {pesos(producto.precio)} por unidad</p>
                    ) : (
                      <p className="pequeno tenue">Ya no está disponible.</p>
                    )}
                    <div className="carrito-item__acciones">
                      {disponible && (
                        <div className="carrito-cantidad" role="group" aria-label={`Cantidad de ${nombre}`}>
                          <button type="button" className="boton boton--secundario" disabled={cantidad === 1} aria-label={`Reducir cantidad de ${nombre}`} onClick={() => cambiarCantidad(codigo, cantidad - 1)}>−</button>
                          <output>{cantidad}</output>
                          <button type="button" className="boton boton--secundario" aria-label={`Aumentar cantidad de ${nombre}`} onClick={() => cambiarCantidad(codigo, cantidad + 1)}>+</button>
                        </div>
                      )}
                      <button type="button" className="enlace" aria-label={`Quitar ${nombre} del carrito`} onClick={() => cambiarCantidad(codigo, 0)}>Quitar</button>
                    </div>
                  </div>
                  {disponible && <strong>{pesos(cantidad * Number(producto.precio))}</strong>}
                </li>
              );
            })}
          </ul>
          <aside className="carrito-resumen" aria-labelledby="titulo-resumen">
            <h2 className="titulo-m" id="titulo-resumen">Resumen del pedido</h2>
            <p className="carrito-resumen__total"><span>Subtotal</span><strong>{pesos(subtotal)}</strong></p>
            {seleccion.length === items.length ? (
              <>
                <p className="pequeno tenue">Confirmamos las cantidades y el costo de entrega por WhatsApp.</p>
                <BotonWhatsApp bloque mensaje={mensaje}>Consultar pedido por WhatsApp</BotonWhatsApp>
              </>
            ) : (
              <p className="pequeno tenue">Quita las fragancias no disponibles para consultar el pedido.</p>
            )}
            <Link className="enlace" to="/catalogo">Seguir explorando</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
