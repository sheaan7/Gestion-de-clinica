import { Utils } from './utils.js';

// Pacientes y médicos por id, para mostrar nombres en lugar de identificadores
export async function cargarPersonas(cliente) {
    const [pacientes, medicos] = await Promise.all([cliente.get('/pacientes'), cliente.get('/medicos')]);
    const porId = (lista = []) => new Map(lista.map((persona) => [persona.id, persona.nombre]));
    return { pacientes: porId(pacientes?.datos?.pacientes), medicos: porId(medicos?.datos?.medicos) };
}

export function llenarSelector(id, personas) {
    document.getElementById(id).insertAdjacentHTML('beforeend', [...personas].map(
        ([valor, nombre]) => `<option value="${Utils.escapar(valor)}">${Utils.escapar(nombre)}</option>`
    ).join(''));
}
