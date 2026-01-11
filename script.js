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
    <input type="number" value="${precio}" style="width:80px"
           oninput="actualizarPrecio(this)">
    <button onclick="eliminarInsumo(this)">X</button>
  `;

  return li;
}

function agregarInsumo(){
  const nombre = document.getElementById('itemNombre').value.trim();
  const precio = parseFloat(document.getElementById('itemPrecio').value);
  const cantidad = parseFloat(document.getElementById('itemCantidad').value) || 1;

  if(!nombre || isNaN(precio)) return;

  document.getElementById('listaInsumos')
    .appendChild(crearItemInsumo(nombre, precio, cantidad));

  limpiarInputs();
  calcularTotales();
}

function eliminarInsumo(btn){
  btn.parentElement.remove();
  calcularTotales();
}

function actualizarPrecio(input){
  const li = input.parentElement;
  li.dataset.precio = parseFloat(input.value) || 0;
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
  let totalBase = 0;

  obtenerInsumosDOM().forEach(i => {
    totalBase += i.precio * i.cantidad;
  });

  const pct = parseFloat(document.getElementById('porcentajeExtra').value) || 0;
  const gananciaDeseada = parseFloat(document.getElementById('gananciaObjetivo').value) || 0;

  const costoConPorcentaje = totalBase + (totalBase * pct / 100);
  const costoFinal = Math.round(costoConPorcentaje);

  const precioSinRedondeo = costoFinal + gananciaDeseada;
  const precioVenta = Math.ceil(precioSinRedondeo / 100) * 100;

  const gananciaReal = precioVenta - costoFinal;

  document.getElementById('totalCosto').innerText = costoFinal.toFixed(2);
  document.getElementById('precioVenta').innerText = precioVenta.toFixed(2);
  document.getElementById('gananciaReal').innerText = gananciaReal.toFixed(2);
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
    gananciaDeseada: parseFloat(document.getElementById('gananciaObjetivo').value) || 0,
    gananciaReal: parseFloat(document.getElementById('gananciaReal').innerText),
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
  document.getElementById('gananciaObjetivo').value = receta.gananciaDeseada;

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

  const lista = JSON.parse(localStorage.getItem('recetas') || '[]');

  lista.forEach(r => {

    const total = Number(r.total || 0);
    const venta = Number(r.venta || 0);
    const gananciaReal = Number(r.gananciaReal || 0);

    html += `
      <div class="tarjeta">
        <h3>${r.nombre}</h3>
        <p>Costo total: $${total.toFixed(2)}</p>
        <p>Precio venta: $${venta.toFixed(2)}</p>
        <p>Ganancia real: $${gananciaReal.toFixed(2)}</p>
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
  document.getElementById('gananciaReal').innerText = '0.00';
  editandoID = null;
}
