// Clase principal de la tienda
class WalaJRStore {
    constructor() {
        this.productos = [];
        this.carrito = [];
        this.productosFiltrados = [];
        this.init();
    }

    async init() {
        await this.cargarProductos();
        this.setupEventListeners();
        this.actualizarContadorCarrito();
    }

    // Cargamos los productos con API FETCH desde nuestro JSON local
    async cargarProductos() {
        try {
            const response = await fetch('assets/data/productos.json');
            if (!response.ok) {
                throw new Error('No se pudieron cargar los productos');
            }
            this.productos = await response.json();
            this.productosFiltrados = [...this.productos];
            this.mostrarProductos();
        } catch (error) {
            console.error('Error cargando productos:', error);
            this.mostrarErrorCarga();
        }
    }

    // Método para manejo de errores en la carga de los productos
    mostrarErrorCarga() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('productos-container').innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Error al cargar los productos. Mostrando productos de ejemplo.
                </div>
            </div>
        `;
        // Mostrar productos de ejemplo si no se puede cargar el JSON local
        this.productos = [
            {
                id: 1,
                nombre: "EA Sports FC 26",
                precio: 69990,
                categoria: "Juego físico",
                imagen: "https://via.placeholder.com/300x400/007bff/ffffff?text=EA+FC+26"
            },
            {
                id: 2,
                nombre: "Grand Theft Auto 6",
                precio: 99990,
                categoria: "Juego físico",
                imagen: "https://via.placeholder.com/300x400/28a745/ffffff?text=GTA+6"
            },
            {
                id: 3,
                nombre: "Red Dead Redemption 2",
                precio: 39990,
                categoria: "Juego digital",
                imagen: "https://via.placeholder.com/300x400/dc3545/ffffff?text=RDR2"
            }
        ];
        this.productosFiltrados = [...this.productos];
        this.mostrarProductos();
    }

    // Método para mostrar los productos con diseño de tarjetas
    mostrarProductos() {
        const container = document.getElementById('productos-container');
        const loading = document.getElementById('loading');
        const noProducts = document.getElementById('no-products');
                
        loading.style.display = 'none';
                
        if (this.productosFiltrados.length === 0) {
            container.innerHTML = '';
            noProducts.style.display = 'block';
            return;
        }
                
        noProducts.style.display = 'none';
                
        container.innerHTML = this.productosFiltrados.map(producto => `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card product-card h-100 shadow-sm">
                    <img src="${producto.imagen}" class="card-img-top product-img" 
                            alt="${producto.nombre}"
                            onerror="this.src='https://via.placeholder.com/300x400/6c757d/ffffff?text=Imagen+No+Disponible'">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${producto.nombre}</h5>
                        <p class="card-text">
                            <span class="badge bg-secondary">${producto.categoria}</span>
                        </p>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="h5 text-success mb-0">$${producto.precio.toLocaleString('es-CL')}</span>
                                <button class="btn btn-add-cart" onclick="store.agregarAlCarrito(${producto.id})">
                                    <i class="fas fa-cart-plus me-1"></i>Agregar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Método para agregar productos al carrito
    agregarAlCarrito(id) {
        const producto = this.productos.find(p => p.id === id);
        if (!producto) return;

        const itemExistente = this.carrito.find(item => item.id === id);
        if (itemExistente) {
            itemExistente.cantidad++;
        } else {
            this.carrito.push({ ...producto, cantidad: 1 });
        }

        this.actualizarCarrito();
        this.mostrarNotificacion(`${producto.nombre} agregado al carrito`, 'success');
    }

    // Método para eliminar productos del carrito
    eliminarDelCarrito(id) {
        this.carrito = this.carrito.filter(item => item.id !== id);
        this.actualizarCarrito();
        this.mostrarNotificacion('Producto eliminado del carrito', 'info');
    }

    cambiarCantidad(id, nuevaCantidad) {
        if (nuevaCantidad <= 0) {
            this.eliminarDelCarrito(id);
            return;
        }

        const item = this.carrito.find(item => item.id === id);
        if (item) {
            item.cantidad = nuevaCantidad;
            this.actualizarCarrito();
        }
    }

    // Método para actualizar el carrito
    actualizarCarrito() {
        this.actualizarContadorCarrito();
        this.mostrarCarrito();
    }

    actualizarContadorCarrito() {
        const contador = this.carrito.reduce((total, item) => total + item.cantidad, 0);
        document.getElementById('cart-count').textContent = contador;
    }

    // Método para mostrar los productos del carrito
    mostrarCarrito() {
        const container = document.getElementById('cart-items');
        const total = this.carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
                
        document.getElementById('cart-total').textContent = total.toLocaleString('es-CL');

        if (this.carrito.length === 0) {
            container.innerHTML = `
                <div class="text-center py-4">
                    <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
                    <p class="text-muted">Tu carrito está vacío</p>
                </div>
            `;
            document.getElementById('checkout-btn').disabled = true;
            return;
        }

        document.getElementById('checkout-btn').disabled = false;
                
        container.innerHTML = this.carrito.map(item => `
            <div class="d-flex align-items-center mb-3 pb-3 border-bottom">
                <img src="${item.imagen}" class="cart-item-img rounded me-3" 
                        alt="${item.nombre}"
                        onerror="this.src='https://via.placeholder.com/60x60/6c757d/ffffff?text=N/A'">
                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.nombre}</h6>
                    <small class="text-muted">$${item.precio.toLocaleString('es-CL')}</small>
                    <div class="d-flex align-items-center mt-1">
                        <button class="btn btn-sm btn-outline-secondary" onclick="store.cambiarCantidad(${item.id}, ${item.cantidad - 1})">-</button>
                        <span class="mx-2">${item.cantidad}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="store.cambiarCantidad(${item.id}, ${item.cantidad + 1})">+</button>
                        <button class="btn btn-sm btn-outline-danger ms-2" onclick="store.eliminarDelCarrito(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Método para limpiar el carrito
    limpiarCarrito() {
        if (this.carrito.length === 0) return;
                
        if (confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
            this.carrito = [];
            this.actualizarCarrito();
            this.mostrarNotificacion('Carrito vaciado', 'info');
        }
    }

    filtrarPorCategoria(categoria) {
        this.productosFiltrados = this.productos.filter(producto => 
            producto.categoria === categoria
        );
        this.mostrarProductos();
        document.getElementById('categoryFilter').value = categoria;
        
        // Actualizar input de búsqueda
        document.getElementById('searchInput').value = '';
    }

    mostrarTodosLosProductos() {
        this.productosFiltrados = [...this.productos];
        this.mostrarProductos();
        document.getElementById('categoryFilter').value = '';
        document.getElementById('searchInput').value = '';
    }

    buscarProductos() {
        this.filtrarProductos();
    }

    filtrarProductos() {
        const categoria = document.getElementById('categoryFilter').value;
        const termino = document.getElementById('searchInput').value.toLowerCase().trim();
                
        this.productosFiltrados = this.productos.filter(producto => {
            const coincideCategoria = !categoria || producto.categoria === categoria;
            const coincideNombre = !termino || producto.nombre.toLowerCase().includes(termino);
            return coincideCategoria && coincideNombre;
        });
                
        this.mostrarProductos();
        
        // Debug para ver qué está pasando
        console.log('Filtros aplicados:', { categoria, termino });
        console.log('Productos filtrados:', this.productosFiltrados.length);
    }

    procesarCompra() {
        if (this.carrito.length === 0) {
            this.mostrarNotificacion('El carrito está vacío', 'error');
            return;
        }
                
        const total = this.carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const items = this.carrito.length;
                
        if (confirm(`¿Confirmar compra por $${total.toLocaleString('es-CL')} (${items} productos)?`)) {
            this.mostrarNotificacion('¡Compra procesada exitosamente!', 'success');
            this.carrito = [];
            this.actualizarCarrito();
            toggleCart();
        }
    }

    mostrarNotificacion(mensaje, tipo = 'info') {
        // Crear notificación toast
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${tipo === 'success' ? 'success' : tipo === 'error' ? 'danger' : 'info'} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-${tipo === 'success' ? 'check' : tipo === 'error' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
                    ${mensaje}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
                
        // Contenedor de toasts
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
            container.style.zIndex = '1060';
            document.body.appendChild(container);
        }
                
        container.appendChild(toast);
        
        // Verificar si Bootstrap está cargado antes de usar Toast
        if (typeof bootstrap !== 'undefined' && bootstrap.Toast) {
            const bsToast = new bootstrap.Toast(toast);
            bsToast.show();
            
            // Limpiar después de mostrar
            toast.addEventListener('hidden.bs.toast', () => {
                toast.remove();
            });
        } else {
            // Fallback si Bootstrap no está disponible
            toast.style.display = 'block';
            toast.style.opacity = '1';
            setTimeout(() => {
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }
    }

    setupEventListeners() {
        // Formulario de contacto
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                        
                const nombre = document.getElementById('nombre').value.trim();
                const email = document.getElementById('email').value.trim();
                const asunto = document.getElementById('asunto').value.trim();
                const mensaje = document.getElementById('mensaje').value.trim();
                        
                if (!nombre || !email || !asunto || !mensaje) {
                    this.mostrarNotificacion('Por favor completa todos los campos', 'error');
                    return;
                }

                // Validación básica de email
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    this.mostrarNotificacion('Por favor ingresa un email válido', 'error');
                    return;
                }
                        
                // Simulamos envío de formulario
                this.mostrarNotificacion('¡Mensaje enviado exitosamente! Te contactaremos pronto.', 'success');
                contactForm.reset();
            });
        }

        // Búsqueda en tiempo real con debounce
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let timeoutId;
            searchInput.addEventListener('input', () => {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                    this.filtrarProductos();
                }, 300); // Esperar 300ms después de que el usuario deje de escribir
            });
        }

        // Navegación suave
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const target = document.querySelector(targetId);
                if (target) {
                    const headerOffset = 80; // Altura aproximada del navbar fijo
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });

        // Cerrar carrito con Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const cartSidebar = document.getElementById('cart-sidebar');
                if (cartSidebar && cartSidebar.classList.contains('open')) {
                    toggleCart();
                }
            }
        });
    }
}

// Funciones globales
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
            
    if (sidebar && overlay) {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
        
        // Prevenir scroll del body cuando el carrito está abierto
        if (sidebar.classList.contains('open')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
}

function filtrarPorCategoria(categoria) {
    if (window.store) {
        store.filtrarPorCategoria(categoria);
    }
}

function mostrarTodosLosProductos() {
    if (window.store) {
        store.mostrarTodosLosProductos();
    }
}

function buscarProductos() {
    if (window.store) {
        store.buscarProductos();
    }
}

function filtrarProductos() {
    if (window.store) {
        store.filtrarProductos();
    }
}

function limpiarCarrito() {
    if (window.store) {
        store.limpiarCarrito();
    }
}

function procesarCompra() {
    if (window.store) {
        store.procesarCompra();
    }
}

// Inicializamos la tienda cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.store = new WalaJRStore();
});

// Fallback por si DOMContentLoaded ya se ejecutó
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        if (!window.store) {
            window.store = new WalaJRStore();
        }
    });
} else {
    window.store = new WalaJRStore();
}