let presupuesto = 0;
let gastos = [];
let idGasto = 0;

/* 
   PRESUPUESTO
    */
function actualizarPresupuesto(valor) {
    const nuevoValor = Number(valor);
    if (!isNaN(nuevoValor) && nuevoValor >= 0) {
        presupuesto = nuevoValor;
        return presupuesto;
    } else {
        return -1;
    }
}

function mostrarPresupuesto() {
    return `Tu presupuesto actual es de ${presupuesto} €`;
}

/*
   CONSTRUCTOR DE GASTO
    */
function CrearGasto(descripcion, valor, fecha, etiquetas = []) {

    const gasto = {
        id: null,
        descripcion: descripcion ? String(descripcion) : "",
        valor: !isNaN(Number(valor)) ? Number(valor) : 0,
        fecha: Date.parse(fecha) ? Date.parse(fecha) : Date.now(),
        etiquetas: Array.isArray(etiquetas) ? etiquetas : [],

        anyadirEtiquetas(...nuevas) {
            nuevas.forEach(et => {
                et = String(et);
                if (!this.etiquetas.includes(et)) this.etiquetas.push(et);
            });
        },

        borrarEtiquetas(...borrar) {
            borrar.forEach(et => {
                et = String(et);
                const idx = this.etiquetas.indexOf(et);
                if (idx !== -1) this.etiquetas.splice(idx, 1);
            });
        },

        actualizarFecha(fechaString) {
            const ts = Date.parse(fechaString);
            if (!isNaN(ts)) {
                this.fecha = ts;
                return true;
            }
            return false;
        },

        actualizarDescripcion(desc) {
            this.descripcion = desc ? String(desc) : "";
        },

        actualizarValor(v) {
            const n = Number(v);
            if (!isNaN(n) && n >= 0) this.valor = n;
        },

        mostrarGasto() {
            return `Gasto correspondiente a ${this.descripcion} con valor ${this.valor} €`;
        },

        mostrarGastoCompleto() {
            const fechaObj = new Date(this.fecha);
            const fechaLocal = fechaObj.toLocaleString();

            let etiquetasTxt = this.etiquetas.map(e => `- ${e}`).join("\n");

            return `${this.mostrarGasto()}.\nFecha: ${fechaLocal}\nEtiquetas:\n${etiquetasTxt}`;
        },

        obtenerPeriodoAgrupacion(periodo) {
            const f = new Date(this.fecha);
            const y = f.getFullYear();
            const m = String(f.getMonth() + 1).padStart(2, "0");
            const d = String(f.getDate()).padStart(2, "0");

            switch (periodo) {
                case "dia": return `${y}-${m}-${d}`;
                case "anyo": return String(y);
                case "mes":
                default: return `${y}-${m}`;
            }
        }
    };

    return gasto;
}

/* 
   GESTIÓN DE GASTOS
    */
function listarGastos() {
    return gastos;
}

function anyadirGasto(gasto) {
    gasto.id = idGasto++;
    gastos.push(gasto);
}

function borrarGasto(id) {
    gastos = gastos.filter(g => g.id !== id);
}

function calcularTotalGastos() {
    return gastos.reduce((t, g) => t + g.valor, 0);
}

function calcularBalance() {
    return presupuesto - calcularTotalGastos();
}

/* 
   FILTROS Y AGRUPACIÓN
   */
function filtrarGastos(filtros = {}) {
    const {
        fechaDesde,
        fechaHasta,
        valorMinimo,
        valorMaximo,
        descripcionContiene,
        etiquetasTiene
    } = filtros;

    const tsDesde = fechaDesde ? Date.parse(fechaDesde) : 0;
    const tsHasta = fechaHasta ? Date.parse(fechaHasta) : Infinity;

    const minValor = Number(valorMinimo) >= 0 ? Number(valorMinimo) : 0;
    const maxValor = Number(valorMaximo) >= 0 ? Number(valorMaximo) : Infinity;

    const texto = descripcionContiene ? descripcionContiene.toLowerCase() : null;

    const etiquetasLower = Array.isArray(etiquetasTiene)
        ? etiquetasTiene.map(e => e.toLowerCase())
        : null;

    return gastos.filter(g => {
        const fechaOk = g.fecha >= tsDesde && g.fecha <= tsHasta;
        const valorOk = g.valor >= minValor && g.valor <= maxValor;

        const descOk = texto ? g.descripcion.toLowerCase().includes(texto) : true;

        const etOk = etiquetasLower
            ? g.etiquetas.some(e => etiquetasLower.includes(e.toLowerCase()))
            : true;

        return fechaOk && valorOk && descOk && etOk;
    });
}

function agruparGastos(periodo = "mes", etiquetas = [], fechaDesde, fechaHasta) {
    const filtrados = filtrarGastos({ fechaDesde, fechaHasta, etiquetasTiene: etiquetas });

    return filtrados.reduce((acum, g) => {
        const clave = g.obtenerPeriodoAgrupacion(periodo);
        acum[clave] = (acum[clave] || 0) + g.valor;
        return acum;
    }, {});
}

/* 
   ALMACENAMIENTO LOCAL
  */
function guardarGastosEnLocalStorage(clave = "gastos_guardados") {
    localStorage.setItem(clave, JSON.stringify(gastos));
}

function sobrescribirGastos(nuevoListado = []) {
    idGasto = 0;
    gastos = nuevoListado.map(obj => {
        const g = CrearGasto(obj.descripcion, obj.valor, obj.fecha, obj.etiquetas);
        g.id = idGasto++; // reasignar ids coherentes
        return g;
    });
}

function cargarGastosDesdeLocalStorage(clave = "gastos_guardados") {
    const datos = localStorage.getItem(clave);
    if (!datos) return false;

    const objetosPlanos = JSON.parse(datos);

    sobrescribirGastos(objetosPlanos);

    return true;
}

/* 
   EXPORTS
   */
export {
    mostrarPresupuesto,
    actualizarPresupuesto,
    CrearGasto,
    listarGastos,
    anyadirGasto,
    borrarGasto,
    calcularTotalGastos,
    calcularBalance,
    filtrarGastos,
    agruparGastos,
    guardarGastosEnLocalStorage,
    cargarGastosDesdeLocalStorage,
    sobrescribirGastos
};
