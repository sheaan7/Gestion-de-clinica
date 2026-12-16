import { Login } from './vistas/login.js';
import { Dashboard } from './vistas/dashboard.js';
import { Pacientes } from './vistas/pacientes.js';
import { Medicos } from './vistas/medicos.js';
import { Citas } from './vistas/citas.js';
import { Historiales } from './vistas/historiales.js';

const FABRICAS = {
    '/': () => new Login(),
    '/login': () => new Login(),
    '/dashboard': () => new Dashboard(),
    '/pacientes': () => new Pacientes(),
    '/medicos': () => new Medicos(),
    '/citas': () => new Citas(),
    '/historiales': () => new Historiales(),
};

const SECCIONES = [
    ['/dashboard', 'Inicio'],
    ['/pacientes', 'Pacientes'],
    ['/medicos', 'Médicos'],
    ['/citas', 'Citas'],
    ['/historiales', 'Historiales'],
];

const barra = (actual) => `
    <header class="barra">
        <span class="marca"><img src="logo.svg" width="32" height="32" alt="">Gestión de Clínica</span>
        <nav aria-label="Secciones">
            ${SECCIONES.map(([ruta, nombre]) => `<a href="#${ruta}" ${ruta === actual ? 'aria-current="page"' : ''}>${nombre}</a>`).join('')}
        </nav>
        <div class="barra-acciones">
            <button type="button" id="btn-tema">Cambiar tema</button>
            <button type="button" id="btn-salir">Salir</button>
        </div>
    </header>`;

export class Router {
    normalizarRuta(ruta) {
        const sinHash = ruta.startsWith('#') ? ruta.slice(1) : ruta;
        if (!sinHash || sinHash === '') return '/';
        return sinHash.startsWith('/') ? sinHash : `/${sinHash}`;
    }

    obtenerRutaActual() {
        const rutaHash = this.normalizarRuta(window.location.hash);
        if (rutaHash !== '/') return rutaHash;
        return this.normalizarRuta(window.location.pathname);
    }

    navegar(ruta) {
        const rutaNormalizada = this.normalizarRuta(ruta);
        const fabrica = FABRICAS[rutaNormalizada];
        if (fabrica) {
            const vista = fabrica();
            const app = document.getElementById('app');
            const esAcceso = rutaNormalizada === '/' || rutaNormalizada === '/login';
            app.innerHTML = (esAcceso ? '' : barra(rutaNormalizada)) + vista.render();
            vista.montar();
            window.location.hash = rutaNormalizada;
        }
    }
}
