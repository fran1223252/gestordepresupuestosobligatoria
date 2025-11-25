import {
  CrearGasto,
  anyadirGasto,
  borrarGasto,
  listarGastos,
  calcularTotalGastos,
  guardarGastosEnLocalStorage,
  cargarGastosDesdeLocalStorage
} from "./gestionPresupuesto.js";

const tpl = document.getElementById("tpl-mi-gasto");

class MiGasto extends HTMLElement {
  constructor() {
    super();
    this._gasto = null;
    this._root = this.attachShadow({ mode: "open" }); // abierto
    this._root.appendChild(tpl.content.cloneNode(true));
    this.$ = s => this._root.querySelector(s);
  }

  set gasto(g) {
    this._gasto = g;
    this._render();
  }

  get gasto() {
    return this._gasto;
  }

  _render() {
    if (!this._gasto) return;
    this.$("#descripcion").textContent = this._gasto.descripcion;
    this.$("#valorProminent").textContent = `${this._gasto.valor} €`;
    this.$("#fecha").textContent = new Date(this._gasto.fecha).toLocaleString();
    this.$("#etiquetas").textContent = this._gasto.etiquetas.length > 0
      ? this._gasto.etiquetas.join(" • ")
      : "Sin etiquetas";
    this.$("#btnDelete").onclick = () => {
      borrarGasto(this._gasto.id);
      this.dispatchEvent(new CustomEvent("gasto-borrado", { bubbles: true }));
    };
  }
}

customElements.define("mi-gasto", MiGasto);

const contListado = document.getElementById("listadoGastos");
const contTotal = document.getElementById("totalGastos");
const formCrear = document.getElementById("createGastoForm");
const btnGuardarLS = document.getElementById("btnGuardarLS");
const btnCargarLS = document.getElementById("btnCargarLS");

function pintarTotal() {
  contTotal.innerHTML = `<strong>Total gastos:</strong> ${calcularTotalGastos()} €`;
}

function renderListado() {
  contListado.innerHTML = "";
  const gastos = listarGastos();
  if (gastos.length === 0) {
    contListado.innerHTML = `<p style="color:#888">No hay gastos registrados.</p>`;
    pintarTotal();
    return;
  }
  gastos.forEach(g => {
    const el = document.createElement("mi-gasto");
    el.gasto = g;
    el.addEventListener("gasto-borrado", () => {
      renderListado();
      pintarTotal();
    });
    contListado.appendChild(el);
  });
  pintarTotal();
}

formCrear.addEventListener("submit", ev => {
  ev.preventDefault();
  const fd = new FormData(formCrear);
  const descripcion = fd.get("descripcion").trim();
  const valor = fd.get("valor");
  const fecha = fd.get("fecha");
  const etiquetasRaw = fd.get("etiquetas");
  const etiquetas = etiquetasRaw ? etiquetasRaw.split(",").map(e=>e.trim()).filter(Boolean) : [];

  const gasto = CrearGasto(descripcion, valor, fecha, etiquetas);
  anyadirGasto(gasto);
  formCrear.reset();
  renderListado();
  pintarTotal();
});

btnGuardarLS.addEventListener("click", () => {
  guardarGastosEnLocalStorage();
  alert("Datos guardados.");
});

btnCargarLS.addEventListener("click", () => {
  const ok = cargarGastosDesdeLocalStorage();
  if (!ok) { alert("No hay datos guardados."); return; }
  renderListado();
  pintarTotal();
  alert("Datos cargados correctamente.");
});


// GASTO INICIAL AUTOMÁTICO

if (listarGastos().length === 0) {
  const gastoInicial = CrearGasto(
    "Gasto inicial",
    10,
    new Date().toISOString().slice(0,16), // fecha actual
    ["inicio"]
  );
  anyadirGasto(gastoInicial);
}

// Inicial
renderListado();
pintarTotal();
