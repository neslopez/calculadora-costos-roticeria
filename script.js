document.addEventListener('DOMContentLoaded', iniciar);

let editandoID = null;

/* ===================== INICIO ===================== */

function iniciar(){
  cargarHistorial();

  document.getElementById('btnAgregar').addEventListener('click', agregarInsumo);
  document.getElementById('btnGuardar').addEventListener('click', guardarElaboracion);
  document.getElementById('btnLimpiar').addEventListener('click', limpiarCampos);

  document.getElementById('porcentajeExtra').addEventListener('input', calcularTotales);
  document.getElementById('gananciaObjetivo').addEventListener('input', calcularTotales);
}

/* ===================== INSUMOS ===================== */

function crearItemInsumo(nombre, precio, cantidad = 1){
  const li = document.createElement('li');
  li.className = 'item';

  li.dataset.nombre = nombre;
  li.dataset.precio = precio;
  li.dataset.cantidad = cantidad;

  li.innerHTML = `
    <span>${nombre}</span>
    <input type="number" value="${precio}"
           oninput="actualizarPrecio(this)"
           style="width:80px;">
    <button onclick="eliminarInsumo(this)">X</button>
  `;

  return li;
}

function agregarInsumo(){
  const nombre = document.getElementById('itemNombre').value.trim();
  const precio = parseFloat(document.getElementById('itemPrecio').value);
  const cantidad = parseFloat(document.getElementById('itemCantidad').value) || 1;

  if(!nombre || isNaN(precio)) return;

  const li = crearItemInsumo(nombre, precio, cantidad);
  document.getElementById('listaInsumos').appendChild(li);

  limpiarInputs();
  calcularTotales();
}

function eliminarInsumo(btn){
  btn.parentElement.remove();
  calcularTotales();
}

function obtenerInsumosDOM(){
  const insumos = [];
  document.querySelectorAll('#listaInsumos li').forEach(li => {
    insumos.push({
      nombre: li.dataset.nombre,
      precio: parseFloat(li.dataset.precio),
      cantidad: parseFloat(li.dataset.cantidad) || 1
    });
  });
  return insumos;
}

/* ===================== CALCULOS ===================== */

function calcularTotales(){
  let total = 0;

  obtenerInsumosDOM().forEach(i => {
    total += i.precio * i.cantidad;
  });

  const pct = parseFloat(document.getElementById('porcentajeExtra').value) || 0;
  const ganancia = parseFloat(document.getElementById('gananciaObjetivo').value) || 0;

  const valorCosto = total + total * pct / 100;
  let venta = valorCosto + ganancia;

  if (venta > 0) {
  venta = Math.ceil(venta / 100) * 100;
}

  document.getElementById('totalCosto').innerText = valorCosto.toFixed(2);
  document.getElementById('precioVenta').innerText = venta.toFixed(2);
}

/* ===================== GUARDAR / EDITAR ===================== */

function guardarElaboracion(){
  const nombre = document.getElementById('insumoNombre').value.trim();
  if(!nombre) return;

  let lista = JSON.parse(localStorage.getItem('recetas') || '[]');

  const receta = {
    id: editandoID || Date.now(),
    nombre,
    insumos: obtenerInsumosDOM(),
    pct: parseFloat(document.getElementById('porcentajeExtra').value) || 0,
    ganancia: parseFloat(document.getElementById('gananciaObjetivo').value) || 0,
    total: parseFloat(document.getElementById('totalCosto').innerText),
    venta: parseFloat(document.getElementById('precioVenta').innerText)
  };

  if(editandoID){
    lista = lista.map(r => r.id === editandoID ? receta : r);
    editandoID = null;
  } else {
    lista.push(receta);
  }

  localStorage.setItem('recetas', JSON.stringify(lista));
  cargarHistorial();
  limpiarCampos();
}

function editarReceta(id){
  const lista = JSON.parse(localStorage.getItem('recetas') || '[]');
  const receta = lista.find(r => r.id === id);
  if(!receta) return;

  editandoID = id;

  document.getElementById('insumoNombre').value = receta.nombre;
  document.getElementById('porcentajeExtra').value = receta.pct;
  document.getElementById('gananciaObjetivo').value = receta.ganancia;

  const ul = document.getElementById('listaInsumos');
  ul.innerHTML = '';

  receta.insumos.forEach(i => {
    ul.appendChild(crearItemInsumo(i.nombre, i.precio, i.cantidad));
  });

  calcularTotales();
}

/* ===================== HISTORIAL ===================== */

function cargarHistorial(){
  const div = document.getElementById('historial');
  let html = '';

  JSON.parse(localStorage.getItem('recetas') || '[]').forEach(r => {
    html += `
      <div class="tarjeta">
        <h3>${r.nombre}</h3>
        <p>Costo total: $${r.total.toFixed(2)}</p>
        <p>Precio venta: $${r.venta.toFixed(2)}</p>
        <p>Ganancia: $${r.ganancia.toFixed(2)}</p>
        <button onclick="editarReceta(${r.id})">Editar</button>
        <button onclick="eliminarReceta(${r.id})">Eliminar</button>
      </div>
    `;
  });

  div.innerHTML = html;
}

function eliminarReceta(id){
  let lista = JSON.parse(localStorage.getItem('recetas') || '[]');
  lista = lista.filter(r => r.id !== id);
  localStorage.setItem('recetas', JSON.stringify(lista));
  cargarHistorial();
}

/* ===================== LIMPIAR ===================== */

function limpiarInputs(){
  document.getElementById('itemNombre').value = '';
  document.getElementById('itemPrecio').value = '';
  document.getElementById('itemCantidad').value = '1';
}

function limpiarCampos(){
  limpiarInputs();
  document.getElementById('listaInsumos').innerHTML = '';
  document.getElementById('totalCosto').innerText = '0.00';
  document.getElementById('precioVenta').innerText = '0.00';
  editandoID = null;
}
function actualizarPrecio(input){
  const li = input.parentElement;
  li.dataset.precio = parseFloat(input.value) || 0;
  calcularTotales();
}
