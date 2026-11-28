// GLOSSWEB - CARRITO ACCESIBLE

const carritoPanel = document.getElementById('aside__contenedor--carrito');
const botonAbrirCarrito = document.querySelector('.header__contenedor--img');
const botonCerrarCarrito = document.getElementById('aside__carrito--close');
const totalElemento = document.querySelector('.aside__carrito--tprecio');
const badge = document.getElementById('header__contenedor--cartBadge');
const productos = document.querySelector('.main__productos');
const contenidoCarrito = document.querySelector('.aside__carrito--body');
const anuncioCarrito = document.getElementById('anuncio-carrito');

let productosCarrito = [];
let elementoQueAbrioCarrito = null;

if (
    carritoPanel && botonAbrirCarrito && botonCerrarCarrito &&
    totalElemento && badge && productos && contenidoCarrito
) {
    carritoPanel.setAttribute('aria-hidden', 'true');
    carritoPanel.inert = true;

    botonAbrirCarrito.setAttribute('aria-expanded', 'false');
    actualizarEtiquetaBotonCarrito(0);

    botonAbrirCarrito.addEventListener('click', abrirCarrito);
    botonCerrarCarrito.addEventListener('click', cerrarCarrito);

    productos.addEventListener('click', agregarProducto);
    contenidoCarrito.addEventListener('click', botonesProductos);

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && carritoEstaAbierto()) {
            cerrarCarrito();
        }
    });
}

function carritoEstaAbierto() {
    return carritoPanel?.classList.contains('open');
}

function abrirCarrito() {
    elementoQueAbrioCarrito = document.activeElement;

    carritoPanel.inert = false;
    carritoPanel.setAttribute('aria-hidden', 'false');

    carritoPanel.classList.remove('close');
    carritoPanel.classList.add('open');

    botonAbrirCarrito.setAttribute('aria-expanded', 'true');

    botonCerrarCarrito.focus();
}

function cerrarCarrito() {
    carritoPanel.classList.remove('open');
    carritoPanel.classList.add('close');

    carritoPanel.setAttribute('aria-hidden', 'true');
    carritoPanel.inert = true;

    botonAbrirCarrito.setAttribute('aria-expanded', 'false');

    if (elementoQueAbrioCarrito) {
        elementoQueAbrioCarrito.focus();
    } else {
        botonAbrirCarrito.focus();
    }
}

// AGREGAR PRODUCTOS AL CARRITO

function agregarProducto(evento) {
    const boton = evento.target.closest('.main__productos--boton');

    if (!boton) return;

    evento.preventDefault();

    const tarjetaProducto = boton.closest('.main__produtos--card');

    if (!tarjetaProducto) return;

    extraeDatosProducto(tarjetaProducto);
}


// EXTRAER INFORMACIÓN DEL PRODUCTO

function extraeDatosProducto(producto) {
    const imagen = producto.querySelector('.main__productos--img');
    const descripcion = producto.querySelector('.main__productos--desc');
    const precio = producto.querySelector('.main__productos--prec');
    const boton = producto.querySelector('.main__productos--boton');

    if (!imagen || !descripcion || !precio || !boton) return;

    const infoProducto = {
        imagen: imagen.src,
        descripcion: descripcion.textContent.trim(),
        precio: precio.textContent.trim(),
        id: boton.dataset.id,
        cantidad: 1
    };

    const existe = productosCarrito.find(
        producto => producto.id === infoProducto.id
    );

    if (existe) {
        existe.cantidad++;
    } else {
        productosCarrito.push(infoProducto);
    }

    carritoHTML();

    anunciarCambio(
        `${infoProducto.descripcion} agregado al carrito.`
    );
}


// ADMINISTRAR LOS BOTONES DEL CARRITO

function botonesProductos(evento) {
    const boton = evento.target.closest('button[data-action]');

    if (!boton) return;

    const productoId = boton.dataset.id;
    const accion = boton.dataset.action;

    const producto = productosCarrito.find(
        producto => producto.id === productoId
    );

    if (!producto) return;

    if (accion === 'aumentar') {
        producto.cantidad++;

        anunciarCambio(
            `Cantidad de ${producto.descripcion}: ${producto.cantidad}.`
        );
    }

    if (accion === 'disminuir') {
        producto.cantidad--;

        if (producto.cantidad <= 0) {
            productosCarrito = productosCarrito.filter(
                item => item.id !== productoId
            );

            anunciarCambio(
                `${producto.descripcion} eliminado del carrito.`
            );
        } else {
            anunciarCambio(
                `Cantidad de ${producto.descripcion}: ${producto.cantidad}.`
            );
        }
    }

    if (accion === 'eliminar') {
        productosCarrito = productosCarrito.filter(
            item => item.id !== productoId
        );

        anunciarCambio(
            `${producto.descripcion} eliminado del carrito.`
        );
    }

    carritoHTML();
}

// CONSTRUIR EL CONTENIDO DEL CARRITO

function carritoHTML() {
    contenidoCarrito.replaceChildren();

    let totalCantidad = 0;
    let totalProductos = 0;

    if (productosCarrito.length === 0) {
        const mensaje = document.createElement('p');

        mensaje.textContent = 'Tu carrito está vacío.';
        contenidoCarrito.appendChild(mensaje);
    }

    productosCarrito.forEach(producto => {
        const {
            imagen,
            descripcion,
            precio,
            cantidad,
            id
        } = producto;

        const precioNumerico = Number(
            precio.replace(/[^0-9.-]+/g, '')
        );

        const fila = document.createElement('article');
        fila.classList.add('aside__carrito--producto');

        // Imagen del producto
        const contenedorImagen = document.createElement('div');
        contenedorImagen.classList.add('aside__carrito--ipr');

        const img = document.createElement('img');
        img.src = imagen;
        img.alt = descripcion;

        contenedorImagen.appendChild(img);

        // Información del producto
        const informacion = document.createElement('div');
        informacion.classList.add('aside__carrito--desyprecio');

        const nombre = document.createElement('p');
        nombre.classList.add('aside__carrito--descripcion');
        nombre.textContent = descripcion;

        const precioElemento = document.createElement('p');
        precioElemento.classList.add('aside__carrito--precio');
        precioElemento.textContent = precio;

        // Controles de cantidad
        const controles = document.createElement('div');
        controles.classList.add('aside__carrito--noelementos');

        const botonMenos = crearBoton(
            '−',
            'disminuir',
            id,
            `Disminuir cantidad de ${descripcion}`
        );

        const cantidadElemento = document.createElement('span');
        cantidadElemento.textContent = cantidad;
        cantidadElemento.setAttribute('aria-label', `Cantidad: ${cantidad}`);

        const botonMas = crearBoton(
            '+',
            'aumentar',
            id,
            `Aumentar cantidad de ${descripcion}`
        );

        controles.append(
            botonMenos,
            cantidadElemento,
            botonMas
        );

        informacion.append(
            nombre,
            precioElemento,
            controles
        );

        // Botón para eliminar
        const contenedorEliminar = document.createElement('div');
        contenedorEliminar.classList.add('aside__carrito--elimina');

        const botonEliminar = crearBoton(
            'Eliminar',
            'eliminar',
            id,
            `Eliminar ${descripcion} del carrito`
        );

        botonEliminar.classList.add('aside__carrito--imgelimina');

        contenedorEliminar.appendChild(botonEliminar);

        fila.append(
            contenedorImagen,
            informacion,
            contenedorEliminar
        );

        contenidoCarrito.appendChild(fila);

        totalCantidad += precioNumerico * cantidad;
        totalProductos += cantidad;
    });

    // Actualizar total
    const formatoMoneda = new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN'
    }).format(totalCantidad);

    totalElemento.textContent = formatoMoneda;

    // Actualizar contador
    actualizarBadge(totalProductos);
}


// CREAR BOTONES ACCESIBLES

function crearBoton(texto, accion, id, etiqueta) {
    const boton = document.createElement('button');

    boton.type = 'button';
    boton.textContent = texto;
    boton.dataset.action = accion;
    boton.dataset.id = id;
    boton.setAttribute('aria-label', etiqueta);

    return boton;
}


// ACTUALIZAR CONTADOR DEL CARRITO

function actualizarBadge(contador) {
    badge.textContent = contador;

    actualizarEtiquetaBotonCarrito(contador);

    badge.classList.remove('animate');

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        void badge.offsetWidth;
        badge.classList.add('animate');
    }
}


// ACTUALIZAR NOMBRE ACCESIBLE DEL CARRITO

function actualizarEtiquetaBotonCarrito(contador) {
    botonAbrirCarrito.setAttribute(
        'aria-label',
        `Abrir carrito de compras. ${contador} productos`
    );
}


// ANUNCIAR CAMBIOS A LECTORES DE PANTALLA

function anunciarCambio(mensaje) {
    if (!anuncioCarrito) return;

    anuncioCarrito.textContent = '';

    window.setTimeout(() => {
        anuncioCarrito.textContent = mensaje;
    }, 50);
}
