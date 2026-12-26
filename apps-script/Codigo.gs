/**
 * Letreros: entrega los precios y las fotos a la app solo a quien tenga la clave.
 * Vive dentro de la hoja de cálculo (Extensiones → Apps Script). Ver docs/conexion-google.md.
 *
 * Aquí no se escribe la clave: se define desde el menú «Letreros» de la hoja.
 */

var ENCABEZADOS = ['activo', 'nombre', 'descripcion', 'precio', 'cantidad', 'tipo', 'foto', 'precio2', 'cantidad2', 'precio3', 'cantidad3'];
var LARGO_MINIMO = 16;
var MAX_FALLOS = 10;
var MINUTOS = 10; // los fallos se cuentan en este lapso y el bloqueo dura lo mismo
var SEGUNDOS_PASE = 21600; // 6 horas, el máximo de CacheService
var TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
var MAX_BYTES_FOTO = 15 * 1024 * 1024;

// ---- Menú de la hoja ----

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Letreros')
    .addItem('1. Preparar encabezados', 'prepararHoja')
    .addItem('2. Elegir carpeta de fotos', 'elegirCarpeta')
    .addItem('3. Cambiar la clave', 'cambiarClave')
    .addToUi();
}

function prepararHoja() {
  var hoja = hojaDePrecios();
  if (hoja.getLastRow() > 0) return avisar('La primera pestaña ya tiene datos; no se cambió nada.');
  hoja.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  var tipos = SpreadsheetApp.newDataValidation().requireValueInList(['mediano', 'pequeño'], true).build();
  hoja.getRange(2, ENCABEZADOS.indexOf('tipo') + 1, 500, 1).setDataValidation(tipos);
}

function elegirCarpeta() {
  var texto = preguntar('Carpeta de fotos', 'Pega el enlace de la carpeta de Google Drive:');
  if (texto === null) return;
  var id = (texto.match(/[-\w]{25,}/) || [])[0];
  try {
    var nombre = DriveApp.getFolderById(id).getName();
    propiedades().setProperty('CARPETA', id);
    avisar('Listo: se usará la carpeta «' + nombre + '».');
  } catch (e) {
    avisar('No se pudo abrir esa carpeta. Revisa el enlace.');
  }
}

function cambiarClave() {
  var clave = preguntar('Clave de la app', 'Escribe la clave nueva (mínimo ' + LARGO_MINIMO + ' caracteres; mejor 4 o 5 palabras al azar):');
  if (clave === null) return;
  if (clave.length < LARGO_MINIMO) return avisar('La clave es muy corta; no se cambió.');
  var sal = aleatorio();
  // La versión forma parte de cada pase: al cambiarla se cierran las sesiones abiertas
  propiedades().setProperties({ SAL: sal, CLAVE: hash(sal + clave), VERSION: aleatorio() });
  propiedades().deleteProperty('FALLOS');
  avisar('Clave cambiada. Las sesiones abiertas se cerraron.');
}

function preguntar(titulo, mensaje) {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt(titulo, mensaje, ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? r.getResponseText().trim() : null;
}

function avisar(mensaje) {
  SpreadsheetApp.getUi().alert(mensaje);
}

// ---- Aplicación web: solo lee ----

function doGet() {
  return ContentService.createTextOutput('Letreros');
}

function doPost(e) {
  var respuesta;
  try {
    respuesta = atender(JSON.parse(e.postData.contents));
  } catch (error) {
    console.error(error);
    respuesta = { ok: false, error: 'interno' };
  }
  return ContentService.createTextOutput(JSON.stringify(respuesta)).setMimeType(ContentService.MimeType.JSON);
}

function atender(p) {
  var config = propiedades().getProperties();
  if (!config.CLAVE || !config.CARPETA) return { ok: false, error: 'config' };
  if (p.accion === 'entrar') return entrar(String(p.clave || ''), config);

  var pase = String(p.pase || '');
  if (!pase || CacheService.getScriptCache().get(llavePase(pase)) !== config.VERSION) return { ok: false, error: 'pase' };
  if (p.accion === 'catalogo') return { ok: true, filas: leerFilas(), fotos: listarFotos(config.CARPETA) };
  if (p.accion === 'foto') return leerFoto(config.CARPETA, String(p.nombre || ''));
  if (p.accion === 'salir') {
    CacheService.getScriptCache().remove(llavePase(pase));
    return { ok: true };
  }
  return { ok: false, error: 'accion' };
}

function entrar(clave, config) {
  // De uno en uno: si no, muchos intentos simultáneos se saltarían el límite
  var candado = LockService.getScriptLock();
  candado.waitLock(10000);
  try {
    var ahora = Date.now();
    var fallos = JSON.parse(propiedades().getProperty('FALLOS') || 'null');
    if (!fallos || ahora > fallos.hasta) fallos = { n: 0, hasta: 0 };
    if (fallos.n >= MAX_FALLOS) return { ok: false, error: 'bloqueado' };
    if (hash(config.SAL + clave) !== config.CLAVE) {
      propiedades().setProperty('FALLOS', JSON.stringify({ n: fallos.n + 1, hasta: ahora + MINUTOS * 60000 }));
      return { ok: false, error: 'clave' };
    }
    if (fallos.n) propiedades().deleteProperty('FALLOS');
  } finally {
    candado.releaseLock();
  }
  var pase = aleatorio();
  CacheService.getScriptCache().put(llavePase(pase), config.VERSION, SEGUNDOS_PASE);
  return { ok: true, pase: pase };
}

/** Texto tal como se ve en la hoja, salvo los precios, que van como número. */
function leerFilas() {
  var rango = hojaDePrecios().getDataRange();
  var valores = rango.getValues();
  var textos = rango.getDisplayValues();
  return textos.map(function (fila, i) {
    return fila.map(function (texto, j) {
      var esPrecio = /^precio/i.test(textos[0][j].trim());
      return esPrecio && typeof valores[i][j] === 'number' ? valores[i][j] : texto;
    });
  });
}

function listarFotos(carpeta) {
  var fotos = {};
  var archivos = DriveApp.getFolderById(carpeta).getFiles();
  while (archivos.hasNext()) {
    var archivo = archivos.next();
    if (TIPOS_FOTO.indexOf(archivo.getMimeType()) >= 0) fotos[archivo.getName()] = archivo.getLastUpdated().getTime();
  }
  return fotos;
}

/** Busca por nombre y solo dentro de la carpeta: no se puede pedir otro archivo del Drive. */
function leerFoto(carpeta, nombre) {
  var archivos = DriveApp.getFolderById(carpeta).getFilesByName(nombre);
  while (archivos.hasNext()) {
    var archivo = archivos.next();
    if (TIPOS_FOTO.indexOf(archivo.getMimeType()) < 0 || archivo.getSize() > MAX_BYTES_FOTO) continue;
    return { ok: true, tipo: archivo.getMimeType(), datos: Utilities.base64Encode(archivo.getBlob().getBytes()) };
  }
  return { ok: false, error: 'foto' };
}

// ---- Utilidades ----

function hojaDePrecios() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function propiedades() {
  return PropertiesService.getScriptProperties();
}

function llavePase(pase) {
  return 'pase:' + hash(pase);
}

function hash(texto) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto, Utilities.Charset.UTF_8));
}

function aleatorio() {
  return Utilities.getUuid() + Utilities.getUuid();
}
