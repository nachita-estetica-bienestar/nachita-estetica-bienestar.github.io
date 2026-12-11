"use strict";

/* MI AGENDA — NACHITA
   Creador Y.B
*/

const CLAVE = "nachita.agenda.v1";

const $ = id => document.getElementById(id);

let registros = {};

try {
  registros = JSON.parse(
    localStorage.getItem(CLAVE) || "{}"
  ) || {};
} catch {
  registros = {};
}

function claveFecha(fecha) {
  const y = fecha.getFullYear();
  const m = String(
    fecha.getMonth() + 1
  ).padStart(2, "0");

  const d = String(
    fecha.getDate()
  ).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function convertirFecha(valor) {
  const [y, m, d] = valor.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function fechaBonita(valor) {
  return convertirFecha(valor)
    .toLocaleDateString("es-CL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
}

const hoy = claveFecha(new Date());

let seleccion = hoy;
let mesActual = new Date();
let borrador = null;

function horarioHabitual(fecha) {

  const dia = convertirFecha(fecha).getDay();

  const abierto = dia !== 5 && dia !== 6;

  return {
    abierto,
    horarios: [
      { hora: "10:00", ocupado: false },
      { hora: "16:00", ocupado: false }
    ]
  };
}

function obtenerDia(fecha) {

  return JSON.parse(JSON.stringify(
    registros[fecha] || horarioHabitual(fecha)
  ));
}

function estadoDia(fecha) {

  const datos = obtenerDia(fecha);

  if (!datos.abierto) return "cerrado";

  if (!datos.horarios.length) return "cerrado";

  if (datos.horarios.every(h => h.ocupado)) {
    return "ocupado";
  }

  return "disponible";
}

function dibujarCalendario() {

  const calendario = $("calendario");

  calendario.innerHTML = "";

  const y = mesActual.getFullYear();
  const m = mesActual.getMonth();

  $("nombreMes").textContent =
    mesActual.toLocaleDateString("es-CL", {
      month: "long",
      year: "numeric"
    });

  const inicio = (
    new Date(y, m, 1).getDay() + 6
  ) % 7;

  const total = new Date(
    y, m + 1, 0
  ).getDate();

  for (let i = 0; i < inicio; i++) {

    calendario.appendChild(
      document.createElement("div")
    );
  }

  for (let d = 1; d <= total; d++) {

    const fecha = claveFecha(
      new Date(y, m, d)
    );

    const boton = document.createElement("button");

    boton.type = "button";
    boton.textContent = d;

    boton.className =
      "dia " + estadoDia(fecha);

    if (fecha === seleccion) {
      boton.classList.add("seleccionado");
    }

    if (fecha < hoy) {

      boton.classList.add("pasado");
      boton.disabled = true;
    }

    boton.setAttribute(
      "aria-label",
      fechaBonita(fecha) + ": " +
      estadoDia(fecha)
    );

    boton.onclick = () => {
      seleccionarFecha(fecha);
    };

    calendario.appendChild(boton);
  }
}

function seleccionarFecha(fecha) {

  if (!fecha || fecha < hoy) return;

  seleccion = fecha;

  mesActual = convertirFecha(fecha);

  borrador = obtenerDia(fecha);

  $("fecha").value = fecha;

  $("fechaSeleccionada").textContent =
    fechaBonita(fecha);

  $("atender").checked = borrador.abierto;

  $("mensaje").textContent = "";

  dibujarCalendario();
  dibujarHorarios();
  dibujarVistaClientas();
}

function dibujarHorarios() {

  $("editorHorarios").hidden =
    !borrador.abierto;

  const lista = $("listaHorarios");

  lista.innerHTML = "";

  borrador.horarios.forEach((horario, i) => {

    const tarjeta = document.createElement("div");

    tarjeta.className = "horario";

    tarjeta.innerHTML = `
      <div class="fila-horario">

        <input type="time"
               aria-label="Horario de atención">

        <button type="button"
                class="eliminar"
                aria-label="Eliminar horario">
          ✕
        </button>

      </div>

      <label>
        <input type="checkbox">
        Hora ocupada
      </label>
    `;

    const hora = tarjeta.querySelector(
      'input[type="time"]'
    );

    const ocupado = tarjeta.querySelector(
      'input[type="checkbox"]'
    );

    hora.value = horario.hora;
    ocupado.checked = horario.ocupado;

    hora.onchange = () => {

      borrador.horarios[i].hora = hora.value;

      $("mensaje").textContent = "";

      dibujarVistaClientas();
    };

    ocupado.onchange = () => {

      borrador.horarios[i].ocupado =
        ocupado.checked;

      $("mensaje").textContent = "";

      dibujarVistaClientas();
    };

    tarjeta.querySelector(".eliminar")
      .onclick = () => {

        borrador.horarios.splice(i, 1);

        $("mensaje").textContent = "";

        dibujarHorarios();
        dibujarVistaClientas();
      };

    lista.appendChild(tarjeta);
  });
}

function dibujarVistaClientas() {

  $("fechaPublica").textContent =
    fechaBonita(seleccion);

  const vista = $("vistaClientas");

  vista.innerHTML = "";

  const disponibles = borrador.horarios
    .filter(h => !h.ocupado && h.hora)
    .sort((a, b) =>
      a.hora.localeCompare(b.hora)
    );

  if (!borrador.abierto ||
      !disponibles.length) {

    const aviso = document.createElement("div");

    aviso.className = "sin-atencion";

    aviso.textContent =
      "🔒 No hay horarios disponibles";

    vista.appendChild(aviso);

    return;
  }

  disponibles.forEach(h => {

    const tarjeta = document.createElement("div");

    tarjeta.className = "hora-publica";

    tarjeta.textContent =
      h.hora + " hrs · Disponible";

    vista.appendChild(tarjeta);
  });
}

$("mesAnterior").onclick = () => {

  mesActual = new Date(
    mesActual.getFullYear(),
    mesActual.getMonth() - 1,
    1
  );

  dibujarCalendario();
};

$("mesSiguiente").onclick = () => {

  mesActual = new Date(
    mesActual.getFullYear(),
    mesActual.getMonth() + 1,
    1
  );

  dibujarCalendario();
};

$("fecha").min = hoy;

$("fecha").onchange = e => {

  seleccionarFecha(e.target.value);
};

$("atender").onchange = e => {

  borrador.abierto = e.target.checked;

  $("mensaje").textContent = "";

  dibujarHorarios();
  dibujarVistaClientas();
};

$("agregarHorario").onclick = () => {

  borrador.horarios.push({
    hora: "12:00",
    ocupado: false
  });

  $("mensaje").textContent = "";

  dibujarHorarios();
  dibujarVistaClientas();
};

$("guardar").onclick = () => {

  if (borrador.abierto) {

    const horas = borrador.horarios
      .map(h => h.hora);

    if (!horas.length || horas.some(h =>
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(h)
    )) {

      $("mensaje").textContent =
        "⚠ Agrega horarios válidos.";

      return;
    }

    if (new Set(horas).size !== horas.length) {

      $("mensaje").textContent =
        "⚠ No puedes repetir horarios.";

      return;
    }
  }

  const nuevosRegistros = {
    ...registros,
    [seleccion]: JSON.parse(
      JSON.stringify(borrador)
    )
  };

  try {

    localStorage.setItem(
      CLAVE,
      JSON.stringify(nuevosRegistros)
    );

    registros = nuevosRegistros;

    $("mensaje").textContent =
      "♡ Disponibilidad guardada correctamente";

    dibujarCalendario();
    dibujarVistaClientas();

  } catch {

    $("mensaje").textContent =
      "⚠ No se pudo guardar la disponibilidad.";
  }
};

seleccionarFecha(hoy);
