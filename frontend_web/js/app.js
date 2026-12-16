import { Router } from './router.js';
import { Autenticacion } from './autenticacion.js';
import { Utils } from './utils.js';

class App {
    constructor() {
        this.router = new Router();
        this.autenticacion = new Autenticacion();
        this.inicializar();
    }

    inicializar() {
        document.body.classList.toggle('dark-mode', localStorage.getItem('tema') === 'oscuro');
        this.autenticacion.verificarSesion();
        this.configurarEventos();
        this.router.navegar(this.router.obtenerRutaActual());
    }

    configurarEventos() {
        window.addEventListener('hashchange', () => {
            this.router.navegar(this.router.obtenerRutaActual());
        });

        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-nav]')) {
                e.preventDefault();
                const ruta = e.target.dataset.nav;
                this.router.navegar(ruta);
            }
            if (e.target.matches('#btn-tema')) this.cambiarTema();
            if (e.target.matches('#btn-salir')) this.autenticacion.cerrarSesion();
        });
    }

    cambiarTema() {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('tema', document.body.classList.contains('dark-mode') ? 'oscuro' : 'claro');
    }
}

document.addEventListener('DOMContentLoaded', () => new App());
