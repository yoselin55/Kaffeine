let usuarioAutenticado = false;
let datosUsuario = { nombre: '', email: '', telefono: '' };
let mouseTrailEnabled = true;
const trailDots = [];


document.addEventListener('DOMContentLoaded', () => {
    inicializarApp();
});

function inicializarApp() {

    crearSplashScreen();

    detectarDispositivo();

    const estacion = detectarEstacion();
    document.body.setAttribute('data-season', estacion);
    
    verificarSesionGuardada();
    
    crearBotonModoOscuro();
    
    window.addEventListener('scroll', actualizarBarraProgreso);
    actualizarBarraProgreso();

    if (window.innerWidth >= 768) {
        document.addEventListener('mousemove', createMouseTrail);
    }
 
    agregarEfectosRipple();
  
    agregarEfectosProductos();
    
    inicializarFormularios();

    inicializarCarrusel();

    inicializarAnimacionesScroll();
    registrarVisita();
 
    inicializarKonami();
    
    establecerFechaMinima();
    
    console.log('%c☕ Kaffeine Web 2.0', 'font-size: 20px; color: #d31212; font-weight: bold;');
    console.log('%cSitio web desarrollado con amor y mucho café ☕', 'font-size: 14px; color: #666;');
    console.log('%c💡 Tip: Prueba el código Konami: ↑ ↑ ↓ ↓ ← → ← → B A', 'font-size: 12px; color: #2ecc71;');
}


function mostrarSeccion(idSeccion) {
    const secciones = ['home', 'productos', 'nosotros', 'reservas'];

    if (idSeccion === 'reservas' && !usuarioAutenticado) {
        mostrarNotificacion('Debes iniciar sesión para hacer una reserva', 'advertencia');
        activarLogin();
        return;
    }

    secciones.forEach(id => {
        const elemento = document.getElementById(id);
        if (elemento) {
            elemento.style.display = 'none';
            elemento.classList.remove('seccion-activa');
        }
    });

    const seleccionada = document.getElementById(idSeccion);
    if (seleccionada) {
        seleccionada.style.display = (idSeccion === 'productos') ? 'flex' : 'block';
        seleccionada.classList.add('seccion-activa');

        if (idSeccion === 'reservas' && usuarioAutenticado) {
            preLlenarFormularioReserva();
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}


function toggleUsuario() {
    if (usuarioAutenticado) {
        mostrarMenuUsuario();
    } else {
        activarLogin();
    }
}

function activarLogin() {
    const modal = document.getElementById('modal-usuario');
    if (modal) {
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
    }
}

function toggleModal() {
    const modal = document.getElementById('modal-usuario');
    if (modal) {
        modal.style.opacity = '0';
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

document.addEventListener('click', (e) => {
    const modal = document.getElementById('modal-usuario');
    if (e.target === modal) {
        toggleModal();
    }
});

function verificarSesionGuardada() {
    const sesionGuardada = localStorage.getItem('kaffeine_session');
    if (sesionGuardada) {
        try {
            datosUsuario = JSON.parse(sesionGuardada);
            usuarioAutenticado = true;
            actualizarUIUsuario();
        } catch (error) {
            console.error('Error al cargar sesión:', error);
            localStorage.removeItem('kaffeine_session');
        }
    }
}

function actualizarUIUsuario() {
    const botonUsuario = document.querySelector('.boton-usuario');
    if (!botonUsuario) return;
    
    const indicadorAnterior = document.querySelector('.indicador-sesion');
    if (indicadorAnterior) indicadorAnterior.remove();
    
    if (usuarioAutenticado) {
        const indicador = document.createElement('div');
        indicador.className = 'indicador-sesion no-dark-mode';
        indicador.style.cssText = `
            position: absolute;
            top: -5px;
            right: -5px;
            width: 12px;
            height: 12px;
            background: #2ecc71;
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 0 10px rgba(46, 204, 113, 0.6);
        `;
        botonUsuario.style.position = 'relative';
        botonUsuario.appendChild(indicador);
    }
}

function mostrarMenuUsuario() {
    const opciones = confirm(`Hola ${datosUsuario.nombre}!\n\n¿Deseas cerrar sesión?`);
    if (opciones) {
        cerrarSesion();
    }
}

function cerrarSesion() {
    localStorage.removeItem('kaffeine_session');
    usuarioAutenticado = false;
    datosUsuario = { nombre: '', email: '', telefono: '' };
    
    const indicador = document.querySelector('.indicador-sesion');
    if (indicador) indicador.remove();
    
    mostrarNotificacion('Sesión cerrada correctamente', 'info');
    mostrarSeccion('home');
}


function mostrarNotificacion(mensaje, tipo = 'info') {
    let contenedor = document.getElementById('toast-container');
    if (!contenedor) {
        contenedor = document.createElement('div');
        contenedor.id = 'toast-container';
        contenedor.className = 'no-dark-mode';
        contenedor.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(contenedor);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    
    const colores = {
        'exito': '#2ecc71',
        'error': '#e74c3c',
        'advertencia': '#f39c12',
        'info': '#3498db'
    };
    
    const iconos = {
        'exito': '✓',
        'error': '✕',
        'advertencia': '⚠',
        'info': 'ℹ'
    };

    toast.style.cssText = `
        background: ${colores[tipo] || colores.info};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 600;
        animation: slideInRight 0.4s ease;
        min-width: 280px;
        max-width: 400px;
    `;

    toast.innerHTML = `
        <span style="font-size: 20px;">${iconos[tipo] || iconos.info}</span>
        <span>${mensaje}</span>
    `;

    contenedor.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.4s ease';
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}


function inicializarFormularios() {
    const modalForm = document.getElementById('modalLoginForm');
    if (modalForm) {
        modalForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (this.checkValidity()) {
                const email = document.getElementById('modalUser').value;
                const password = document.getElementById('modalPass').value;
                
                const usuarios = JSON.parse(localStorage.getItem('kaffeine_usuarios') || '[]');
                const usuario = usuarios.find(u => u.email === email && u.password === password);
                
                if (usuario) {
                    usuarioAutenticado = true;
                    datosUsuario = {
                        nombre: usuario.nombre,
                        email: usuario.email,
                        telefono: usuario.telefono
                    };
                    
                    localStorage.setItem('kaffeine_session', JSON.stringify(datosUsuario));
                    actualizarUIUsuario();
                    mostrarNotificacion(`¡Bienvenido de nuevo, ${datosUsuario.nombre}!`, 'exito');
                    toggleModal();
                } else {
                    mostrarNotificacion('Credenciales incorrectas', 'error');
                }
            }
        });
    }

    const miniRegistro = document.getElementById('miniRegistro');
    if (miniRegistro) {
        miniRegistro.addEventListener('submit', function(e) {
            e.preventDefault();
            toggleModal();
            setTimeout(() => {
                mostrarModalRegistro();
            }, 300);
        });
    }

    const formReserva = document.getElementById('formReserva');
    if (formReserva) {
        formReserva.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!usuarioAutenticado) {
                mostrarNotificacion('Debes iniciar sesión primero', 'advertencia');
                activarLogin();
                return;
            }
            
            if (this.checkValidity()) {
                const datosReserva = {
                    nombre: document.getElementById('nombres').value + ' ' + document.getElementById('apellidos').value,
                    email: document.getElementById('correo').value,
                    telefono: document.getElementById('celular').value,
                    fecha: document.getElementById('fecha').value,
                    hora: document.getElementById('hora').value,
                    sede: document.getElementById('sede').value,
                    mensaje: document.getElementById('requisitos').value
                };
                
                const reservas = JSON.parse(localStorage.getItem('kaffeine_reservas') || '[]');
                reservas.push({
                    ...datosReserva,
                    id: Date.now(),
                    fecha_creacion: new Date().toISOString()
                });
                localStorage.setItem('kaffeine_reservas', JSON.stringify(reservas));
                
                mostrarNotificacion('¡Reserva confirmada! Te esperamos.', 'exito');
                this.reset();
                mostrarModalConfirmacion(datosReserva);
            }
        });
    }
}

function preLlenarFormularioReserva() {
    if (usuarioAutenticado) {
        const inputNombres = document.getElementById('nombres');
        const inputEmail = document.getElementById('correo');
        const inputTel = document.getElementById('celular');
        
        if (inputNombres && datosUsuario.nombre) {
            const partesNombre = datosUsuario.nombre.split(' ');
            inputNombres.value = partesNombre[0] || '';
            
            const inputApellidos = document.getElementById('apellidos');
            if (inputApellidos && partesNombre.length > 1) {
                inputApellidos.value = partesNombre.slice(1).join(' ');
            }
        }
        if (inputEmail) inputEmail.value = datosUsuario.email;
        if (inputTel && datosUsuario.telefono) inputTel.value = datosUsuario.telefono;
    }
}

function establecerFechaMinima() {
    const inputFecha = document.getElementById('fecha');
    if (inputFecha) {
        const hoy = new Date();
        const manana = new Date(hoy);
        manana.setDate(manana.getDate() + 1);
        
        const fechaMinima = manana.toISOString().split('T')[0];
        inputFecha.setAttribute('min', fechaMinima);
    }
}

function mostrarModalRegistro() {
    const modalBg = document.createElement('div');
    modalBg.className = 'modal-registro-bg no-dark-mode';
    modalBg.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.85);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10002;
        animation: fadeIn 0.3s ease;
    `;
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        background: white;
        padding: 40px;
        border-radius: 15px;
        max-width: 450px;
        width: 90%;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        animation: slideUp 0.4s ease;
        position: relative;
        max-height: 90vh;
        overflow-y: auto;
    `;
    
    modal.innerHTML = `
        <span class="cerrar-modal-registro" style="
            position: absolute;
            top: 15px;
            right: 20px;
            font-size: 28px;
            cursor: pointer;
            color: #999;
            line-height: 1;
        ">×</span>
        
        <div style="text-align: center; margin-bottom: 30px;">
            <img src="imagenes/logo.png" alt="Logo" style="width: 60px; margin-bottom: 15px;">
            <h2 style="color: #d31212; font-family: 'Playfair Display', serif; margin: 0;">
                Crear Cuenta
            </h2>
            <p style="color: #666; margin-top: 10px;">
                Únete a la familia Kaffeine
            </p>
        </div>
        
        <form id="formRegistroCompleto" style="display: flex; flex-direction: column; gap: 15px;">
            <div>
                <label style="display: block; font-weight: 700; color: #333; margin-bottom: 5px; font-size: 0.9rem;">
                    Nombre Completo *
                </label>
                <input type="text" id="regNombre" placeholder="Juan Pérez" required
                    style="width: 100%; padding: 12px; border: 2px solid #eee; border-radius: 5px; 
                           font-size: 1rem; outline: none; transition: border 0.3s;">
            </div>
            
            <div>
                <label style="display: block; font-weight: 700; color: #333; margin-bottom: 5px; font-size: 0.9rem;">
                    Correo Electrónico *
                </label>
                <input type="email" id="regEmail" placeholder="correo@ejemplo.com" required
                    style="width: 100%; padding: 12px; border: 2px solid #eee; border-radius: 5px; 
                           font-size: 1rem; outline: none; transition: border 0.3s;">
            </div>
            
            <div>
                <label style="display: block; font-weight: 700; color: #333; margin-bottom: 5px; font-size: 0.9rem;">
                    Teléfono (Opcional)
                </label>
                <input type="tel" id="regTelefono" placeholder="999888777" pattern="[0-9]{9}"
                    style="width: 100%; padding: 12px; border: 2px solid #eee; border-radius: 5px; 
                           font-size: 1rem; outline: none; transition: border 0.3s;">
            </div>
            
            <div>
                <label style="display: block; font-weight: 700; color: #333; margin-bottom: 5px; font-size: 0.9rem;">
                    Contraseña *
                </label>
                <input type="password" id="regPassword" placeholder="Mínimo 6 caracteres" required minlength="6"
                    style="width: 100%; padding: 12px; border: 2px solid #eee; border-radius: 5px; 
                           font-size: 1rem; outline: none; transition: border 0.3s;">
            </div>
            
            <div>
                <label style="display: block; font-weight: 700; color: #333; margin-bottom: 5px; font-size: 0.9rem;">
                    Confirmar Contraseña *
                </label>
                <input type="password" id="regPasswordConfirm" placeholder="Repite tu contraseña" required minlength="6"
                    style="width: 100%; padding: 12px; border: 2px solid #eee; border-radius: 5px; 
                           font-size: 1rem; outline: none; transition: border 0.3s;">
            </div>
            
            <button type="submit" style="
                background: #d31212; color: white; border: none; padding: 15px; 
                border-radius: 5px; font-weight: bold; font-size: 16px; 
                cursor: pointer; text-transform: uppercase; margin-top: 10px;
                transition: background 0.3s;">
                CREAR CUENTA
            </button>
            
            <p style="text-align: center; color: #666; font-size: 0.9rem; margin-top: 10px;">
                ¿Ya tienes cuenta? 
                <a href="javascript:void(0)" id="linkVolverLogin" style="color: #d31212; font-weight: bold; text-decoration: none;">
                    Inicia sesión
                </a>
            </p>
        </form>
    `;
    
    modalBg.appendChild(modal);
    document.body.appendChild(modalBg);

    const inputs = modal.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.borderColor = '#d31212';
            this.style.backgroundColor = '#fffafa';
        });
        input.addEventListener('blur', function() {
            this.style.borderColor = '#eee';
            this.style.backgroundColor = 'white';
        });
    });

    const cerrar = modal.querySelector('.cerrar-modal-registro');
    cerrar.addEventListener('click', () => modalBg.remove());
    
    modalBg.addEventListener('click', (e) => {
        if (e.target === modalBg) modalBg.remove();
    });
    
    modal.querySelector('#linkVolverLogin').addEventListener('click', () => {
        modalBg.remove();
        activarLogin();
    });

    modal.querySelector('#formRegistroCompleto').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nombre = document.getElementById('regNombre').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const telefono = document.getElementById('regTelefono').value.trim();
        const password = document.getElementById('regPassword').value;
        const passwordConfirm = document.getElementById('regPasswordConfirm').value;
        if (password !== passwordConfirm) {
            mostrarNotificacion('Las contraseñas no coinciden', 'error');
            return;
        }
        
        const usuarios = JSON.parse(localStorage.getItem('kaffeine_usuarios') || '[]');
        
        if (usuarios.some(u => u.email === email)) {
            mostrarNotificacion('Este correo ya está registrado', 'error');
            return;
        }

        usuarios.push({
            nombre: nombre,
            email: email,
            telefono: telefono,
            password: password,
            fecha_registro: new Date().toISOString()
        });
        
        localStorage.setItem('kaffeine_usuarios', JSON.stringify(usuarios));
        usuarioAutenticado = true;
        datosUsuario = { nombre, email, telefono };
        localStorage.setItem('kaffeine_session', JSON.stringify(datosUsuario));
        
        actualizarUIUsuario();
        modalBg.remove();
        mostrarNotificacion(`¡Bienvenido, ${nombre}! Cuenta creada exitosamente`, 'exito');
    });
}

function mostrarModalConfirmacion(datos) {
    const modalBg = document.createElement('div');
    modalBg.className = 'no-dark-mode';
    modalBg.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10001;
        animation: fadeIn 0.3s ease;
    `;
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        background: white;
        padding: 40px;
        border-radius: 15px;
        max-width: 500px;
        text-align: center;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        animation: slideUp 0.4s ease;
    `;
    
    modal.innerHTML = `
        <div style="font-size: 60px; margin-bottom: 20px;">✓</div>
        <h2 style="color: #d31212; font-family: 'Playfair Display', serif; margin-bottom: 15px;">
            ¡Reserva Confirmada!
        </h2>
        <p style="color: #666; margin-bottom: 25px;">
            Hemos recibido tu reserva para<br>
            el día <strong>${formatearFecha(datos.fecha)}</strong> a las <strong>${datos.hora}</strong>
        </p>
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <p style="margin: 5px 0; color: #333;">
                👤 ${datos.nombre}<br>
                📧 ${datos.email}<br>
                📱 ${datos.telefono}<br>
                📍 ${datos.sede === 'chacarilla' ? 'Sede Chacarilla' : 'Sede Miraflores'}
            </p>
        </div>
        <button onclick="this.closest('div').closest('div').remove()" 
                style="background: #d31212; color: white; border: none; padding: 15px 40px; 
                       border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 16px;">
            ENTENDIDO
        </button>
    `;
    
    modalBg.appendChild(modal);
    document.body.appendChild(modalBg);
    
    modalBg.addEventListener('click', (e) => {
        if (e.target === modalBg) {
            modalBg.remove();
        }
    });
}

function formatearFecha(fecha) {
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', opciones);
}

function mostrarRecuperarPassword() {
    toggleModal();
    setTimeout(() => {
        mostrarNotificacion('Función de recuperación en desarrollo. Contacta al administrador.', 'info');
    }, 300);
}


function inicializarCarrusel() {
    const slides = document.querySelectorAll('.slide-img');
    const dots = document.querySelectorAll('.punto-diamante');
    let currentIndex = 0;
    let autoPlay;
    let isPaused = false;

    if (slides.length === 0) return;

    function changeSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));

        currentIndex = (index + slides.length) % slides.length;

        slides[currentIndex].classList.add('active');
        dots[currentIndex].classList.add('active');
    }

    function startTimer() {
        if (autoPlay) clearInterval(autoPlay);
        autoPlay = setInterval(() => {
            if (!isPaused) {
                changeSlide(currentIndex + 1);
            }
        }, 3000);
    }

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            changeSlide(i);
            startTimer();
        });
    });

    const contenedorGaleria = document.querySelector('.contenido-gif');
    if (contenedorGaleria) {
        contenedorGaleria.addEventListener('mouseenter', () => {
            isPaused = true;
        });
        
        contenedorGaleria.addEventListener('mouseleave', () => {
            isPaused = false;
        });
    }

    startTimer();
}


function agregarEfectosRipple() {
    document.querySelectorAll('.item-producto, .boton-pdf, .boton-enviar, nav ul li a, .btn-entrar').forEach(el => {
        el.style.position = 'relative';
        el.style.overflow = 'hidden';
        el.addEventListener('click', crearRipple);
    });
}

function crearRipple(e) {
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
    ripple.style.top = e.clientY - rect.top - size / 2 + 'px';
    e.currentTarget.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
}

function agregarEfectosProductos() {
    document.querySelectorAll('.item-producto').forEach(item => {
        item.addEventListener('click', (e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            crearParticulaCafe(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
    });
}

function crearParticulaCafe(x, y) {
    const particulas = ['☕', '🫘', '☕', '☕'];
    const particula = document.createElement('div');
    particula.className = 'coffee-particle';
    particula.textContent = particulas[Math.floor(Math.random() * particulas.length)];
    particula.style.left = x + 'px';
    particula.style.top = y + 'px';
    document.body.appendChild(particula);
    
    setTimeout(() => particula.remove(), 3000);
}

function createMouseTrail(e) {
    if (!mouseTrailEnabled || window.innerWidth < 768) return;
    
    const dot = document.createElement('div');
    dot.style.cssText = `
        position: fixed;
        width: 8px;
        height: 8px;
        background: #d31212;
        border-radius: 50%;
        pointer-events: none;
        z-index: 9998;
        left: ${e.clientX}px;
        top: ${e.clientY}px;
        opacity: 0.6;
        transition: opacity 0.5s ease;
    `;
    
    document.body.appendChild(dot);
    trailDots.push(dot);
    
    setTimeout(() => {
        dot.style.opacity = '0';
        setTimeout(() => {
            dot.remove();
            trailDots.shift();
        }, 500);
    }, 100);
    
    if (trailDots.length > 15) {
        const oldDot = trailDots.shift();
        if (oldDot) oldDot.remove();
    }
}

function actualizarBarraProgreso() {
    let progressBar = document.getElementById('progress-bar');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.id = 'progress-bar';
        document.body.appendChild(progressBar);
    }
    
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.scrollY;
    const scrollPercent = (scrollTop / (documentHeight - windowHeight)) * 100;
    
    progressBar.style.width = scrollPercent + '%';
}

function inicializarAnimacionesScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
            }
        });
    }, observerOptions);

    const elementosAnimados = document.querySelectorAll('.item-producto, .bloque-historia, .contenedor-seccion');
    elementosAnimados.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });

    const revealStyle = document.createElement('style');
    revealStyle.textContent = `
        .reveal-active {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(revealStyle);
}


function crearBotonModoOscuro() {
    const boton = document.createElement('button');
    boton.id = 'toggle-dark-mode';
    boton.className = 'no-dark-mode';
    boton.innerHTML = '🌞';
    boton.setAttribute('aria-label', 'Cambiar modo de visualización');
    boton.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: #d31212;
        color: white;
        border: none;
        font-size: 28px;
        cursor: pointer;
        box-shadow: 0 5px 20px rgba(211, 18, 18, 0.4);
        z-index: 1000;
        transition: all 0.3s ease;
    `;
    
    boton.addEventListener('mouseenter', () => {
        boton.style.transform = 'scale(1.1) rotate(15deg)';
    });
    
    boton.addEventListener('mouseleave', () => {
        boton.style.transform = 'scale(1) rotate(0deg)';
    });
    
    boton.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const isLight = document.body.classList.contains('light-mode');

        boton.innerHTML = isLight ? '🌑' : '🌞';

        localStorage.setItem('kaffeine_theme_mode', isLight ? 'light' : 'dark');

        mostrarNotificacion(
            isLight ? 'Modo claro activado 🌞' : 'Modo oscuro activado 🌑', 
            'info'
        );

        crearParticulaCafe(window.innerWidth - 60, window.innerHeight - 60);
    });
    
    document.body.appendChild(boton);

    const savedMode = localStorage.getItem('kaffeine_theme_mode');
    if (savedMode === 'light') {
        document.body.classList.add('light-mode');
        boton.innerHTML = '🌑';
    }
}


function detectarEstacion() {
    const mes = new Date().getMonth();
    if (mes >= 2 && mes <= 4) return 'spring';
    if (mes >= 5 && mes <= 7) return 'summer';
    if (mes >= 8 && mes <= 10) return 'autumn';
    return 'winter';
}

function detectarDispositivo() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
        document.body.classList.add('mobile-device');
        mouseTrailEnabled = false;
    }
}

function crearSplashScreen() {
    const splash = document.createElement('div');
    splash.id = 'splash-screen';
    splash.innerHTML = `
        <img src="imagenes/logo.png" class="logo-splash" alt="Kaffeine">
    `;
    document.body.appendChild(splash);
}

function registrarVisita() {
    let visitas = parseInt(localStorage.getItem('kaffeine_visitas') || '0');
    visitas++;
    localStorage.setItem('kaffeine_visitas', visitas);
    
    if (visitas === 1) {
        setTimeout(() => {
            mostrarNotificacion('¡Bienvenido a Kaffeine! ☕', 'info');
        }, 2500);
    }
}


let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

function inicializarKonami() {
    document.addEventListener('keydown', (e) => {
        konamiCode.push(e.key);
        if (konamiCode.length > konamiSequence.length) {
            konamiCode.shift();
        }
        
        if (JSON.stringify(konamiCode) === JSON.stringify(konamiSequence)) {
            activarModoFiesta();
        }
    });
}

function activarModoFiesta() {
    document.body.style.animation = 'rainbow 2s linear infinite';
    mostrarNotificacion('🎉 ¡MODO FIESTA ACTIVADO! 🎉', 'exito');
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    setTimeout(() => {
        document.body.style.animation = '';
        mostrarNotificacion('Modo fiesta desactivado', 'info');
    }, 10000);
}

const animationStyles = document.createElement('style');
animationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes slideUp {
        from {
            transform: translateY(50px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(animationStyles);