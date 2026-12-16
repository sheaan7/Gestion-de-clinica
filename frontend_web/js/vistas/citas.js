import { ClienteAPI } from '../api-cliente.js';
import { Utils } from '../utils.js';
import { cargarPersonas, llenarSelector } from '../personas.js';

export class Citas {
    constructor() {
        this.cliente = new ClienteAPI();
    }

    render() {
        return `
            <div class="main-content">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h1 class="h2">Citas</h1>
                    <button class="btn btn-success" id="btn-nueva-cita">+ Nueva cita</button>
                </div>

                <div id="form-cita" class="card mb-3" style="display:none">
                    <div class="card-body">
                        <h5 class="card-title">Nueva cita</h5>
                        <form id="formulario-cita">
                            <div class="row g-2">
                                <div class="col-md-6">
                                    <select class="form-select" id="cita-paciente-id" aria-label="Paciente" required>
                                        <option value="">Paciente</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <select class="form-select" id="cita-medico-id" aria-label="Médico" required>
                                        <option value="">Médico</option>
                                    </select>
                                </div>
                                <div class="col-md-4">
                                    <input type="date" class="form-control" id="cita-fecha" required>
                                </div>
                                <div class="col-md-4">
                                    <input type="time" class="form-control" id="cita-hora-inicio" placeholder="Hora inicio" required>
                                </div>
                                <div class="col-md-4">
                                    <input type="time" class="form-control" id="cita-hora-fin" placeholder="Hora fin" required>
                                </div>
                                <div class="col-12">
                                    <input type="text" class="form-control" id="cita-motivo" placeholder="Motivo de la cita" required>
                                </div>
                            </div>
                            <div class="mt-2 d-flex gap-2">
                                <button type="submit" class="btn btn-primary">Guardar</button>
                                <button type="button" class="btn btn-secondary" id="btn-cancelar-cita">Cancelar</button>
                            </div>
                        </form>
                        <p id="cita-error" class="text-danger mt-2" style="display:none"></p>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Médico</th><th>Motivo</th><th>Estado</th><th>Acciones</th></tr>
                        </thead>
                        <tbody id="tabla-citas">
                            <tr><td colspan="7" class="text-muted">Cargando...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
    }

    async montar() {
        document.getElementById('btn-nueva-cita').addEventListener('click', () => this.mostrarFormulario());
        document.getElementById('btn-cancelar-cita').addEventListener('click', () => this.ocultarFormulario());
        document.getElementById('formulario-cita').addEventListener('submit', (e) => { e.preventDefault(); this.guardar(); });
        this.personas = await cargarPersonas(this.cliente).catch(() => ({ pacientes: new Map(), medicos: new Map() }));
        llenarSelector('cita-paciente-id', this.personas.pacientes);
        llenarSelector('cita-medico-id', this.personas.medicos);
        await this.cargarLista();
    }

    mostrarFormulario() {
        document.getElementById('form-cita').style.display = '';
        document.getElementById('cita-error').style.display = 'none';
        document.getElementById('formulario-cita').reset();
    }

    ocultarFormulario() {
        document.getElementById('form-cita').style.display = 'none';
    }

    async guardar() {
        const datos = {
            paciente_id: document.getElementById('cita-paciente-id').value.trim(),
            medico_id: document.getElementById('cita-medico-id').value.trim(),
            fecha_cita: document.getElementById('cita-fecha').value,
            hora_inicio: document.getElementById('cita-hora-inicio').value,
            hora_fin: document.getElementById('cita-hora-fin').value,
            motivo: document.getElementById('cita-motivo').value.trim(),
        };
        const errorEl = document.getElementById('cita-error');
        try {
            const resp = await this.cliente.post('/citas', datos);
            if (resp.cita) {
                this.ocultarFormulario();
                await this.cargarLista();
            } else {
                errorEl.textContent = resp.mensaje || (resp.detail && typeof resp.detail === 'string' ? resp.detail : 'Error al guardar');
                errorEl.style.display = '';
            }
        } catch {
            errorEl.textContent = 'Error de conexión';
            errorEl.style.display = '';
        }
    }

    async cargarLista() {
        const tabla = document.getElementById('tabla-citas');
        if (!tabla) return;
        try {
            const resp = await this.cliente.get('/citas');
            const lista = resp?.datos?.citas || resp?.citas || [];
            if (lista.length === 0) {
                tabla.innerHTML = '<tr><td colspan="7" class="text-muted">Sin citas registradas</td></tr>';
                return;
            }
            tabla.innerHTML = lista.map(c => `
                <tr>
                    <td>${Utils.escapar(c.fecha_cita || c.fecha || '-')}</td>
                    <td>${Utils.escapar(c.hora_inicio || c.hora || '-')}</td>
                    <td>${Utils.escapar(this.personas.pacientes.get(c.paciente_id) || c.paciente_id || '-')}</td>
                    <td>${Utils.escapar(this.personas.medicos.get(c.medico_id) || c.medico_id || '-')}</td>
                    <td>${Utils.escapar(c.motivo || '-')}</td>
                    <td>${Utils.escapar(c.estado || 'pendiente')}</td>
                    <td>
                        ${c.estado === 'cancelada' ? '' : `<button class="btn btn-sm btn-outline-danger" data-cancelar-cita="${Utils.escapar(c.id)}">Cancelar</button>`}
                    </td>
                </tr>`).join('');

            tabla.querySelectorAll('[data-cancelar-cita]').forEach(btn => {
                btn.addEventListener('click', () => this.cancelar(btn.dataset.cancelarCita));
            });
        } catch {
            tabla.innerHTML = '<tr><td colspan="7" class="text-danger">Error al cargar citas</td></tr>';
        }
    }

    async cancelar(id) {
        if (!confirm('¿Cancelar esta cita?')) return;
        await this.cliente.patch(`/citas/${id}/cancelar`, { razon_cancelacion: 'Cancelada desde la agenda' });
        await this.cargarLista();
    }
}
