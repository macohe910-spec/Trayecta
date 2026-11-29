const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { createContext, runInContext } = require('node:vm');

const script = readFileSync(join(__dirname, '../maqueta/script.js'), 'utf8');

function iniciarPrototipo() {
  const entrada = {};
  const context = createContext({
    assert, entrada,
    document: {
      getElementById: id => entrada[id] || { addEventListener() {} },
      querySelectorAll: () => []
    },
    window: { addEventListener() {} }
  });
  runInContext(script, context);
  runInContext('showToast = () => {}; navigate = () => {}; closeModal = () => {};', context);
  return codigo => runInContext(codigo, context);
}

test('publicación por grupo valida todas las filas antes de guardar', () => {
  iniciarPrototipo()(`
    entrada['nota-3-C1'] = { value: '4' };
    entrada['nota-4-C1'] = { value: '' };
    publicarCorte('G03', 'C1');
    assert.equal(obtenerMatricula(3).notas.C1.valor, null);
    assert.equal(AUDITORIA.length, 0);
    entrada['nota-4-C1'].value = '0';
    publicarCorte('G03', 'C1');
    assert.equal(obtenerMatricula(3).notas.C1.estado, 'PUBLICADA');
    assert.equal(obtenerMatricula(4).notas.C1.valor, 0);
  `);
});

test('el cierre bloquea borradores y deja cerradas las notas publicadas', () => {
  iniciarPrototipo()(`
    cambiarEstadoPeriodo();
    assert.equal(PERIODO_ACTUAL.estado, 'ABIERTO');
    obtenerMatricula(3).estado = 'CANCELADA';
    cambiarEstadoPeriodo();
    assert.equal(PERIODO_ACTUAL.estado, 'CERRADO');
    assert.equal(obtenerMatricula(1).notas.C2.estado, 'CERRADA');
  `);
});

test('solicitud única, presentación y publicación de una habilitación', () => {
  iniciarPrototipo()(`
    solicitarHabilitacion(4);
    assert.equal(solicitudHabilitacion(4), undefined);
    PERIODO_ACTUAL.ventanaHabilitacion = { inicio: fechaLocal(), fin: fechaLocal() };
    solicitarHabilitacion(4);
    solicitarHabilitacion(4);
    assert.equal(SOLICITUDES.filter(s => s.matriculaId === 4).length, 1);
    const solicitud = solicitudHabilitacion(4);
    currentRole = 'admin';
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    assert.equal(aplicarResolucionSolicitud(solicitud, 'APROBADA', fechaLocal(manana) + 'T20:00'), true);
    currentRole = 'teacher';
    guardarRegistroHabilitacion(4);
    assert.equal(solicitud.estado, 'APROBADA');
    solicitud.fechaHoraProgramada = '2000-01-01T08:00';
    guardarRegistroHabilitacion(4);
    assert.equal(solicitud.estado, 'PRESENTADA');
    entrada['nota-habilitacion'] = { value: '' };
    guardarRegistroHabilitacion(4);
    assert.equal(solicitud.estado, 'PRESENTADA');
    entrada['nota-habilitacion'].value = '3.7';
    const notas = obtenerMatricula(4).notas;
    const original = calcularDefinitiva(notas);
    guardarRegistroHabilitacion(4);
    assert.equal(solicitud.estado, 'CALIFICADA');
    assert.equal(calcularDefinitiva(notas), 3.7);
    assert.equal(calcularDefinitiva({ ...notas, HAB: null }), original);
  `);
});

test('una inscripción con cruce no consume cupo al aprobarse', () => {
  iniciarPrototipo()(`
    const grupo = GRUPOS_DISPONIBLES[1];
    grupo.dia = GRUPOS_DISPONIBLES[0].dia;
    grupo.horaInicio = '09:00';
    const cupos = grupo.cupos;
    const solicitud = { tipo: 'INSCRIPCION', estudiante: USERS.student.name,
      materia: grupo.materia, grupo: grupo.id, estado: 'PENDIENTE' };
    assert.equal(aplicarResolucionSolicitud(solicitud, 'APROBADA'), false);
    assert.equal(grupo.cupos, cupos);
    assert.equal(solicitud.estado, 'PENDIENTE');
  `);
});

test('el administrativo crea y edita usuarios con auditoría', () => {
  iniciarPrototipo()(`
    currentRole = 'admin';
    const datos = new Map([
      ['nombre', 'Usuario de prueba'], ['correo', 'prueba@example.com'],
      ['programa', 'Sistemas'], ['rol', 'Estudiante'], ['estado', 'active']
    ]);
    guardarUsuario(null, datos);
    guardarUsuario(null, datos);
    const usuarios = USERS_LIST.filter(usuario => usuario.email === 'prueba@example.com');
    assert.equal(usuarios.length, 1);
    datos.set('rol', 'Docente');
    guardarUsuario(usuarios[0].id, datos);
    assert.equal(USERS_LIST.find(usuario => usuario.id === usuarios[0].id).role, 'Docente');
    assert.equal(AUDITORIA.length, 2);
  `);
});
