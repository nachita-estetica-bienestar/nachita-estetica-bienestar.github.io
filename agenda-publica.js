import { db } from "./mi-agenda/firebase.js";

import {
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const fecha = document.getElementById("fecha");
const hora = document.getElementById("hora");
const formulario = document.getElementById("formReserva");
const estado = document.getElementById("estadoReserva");
const boton = formulario.querySelector('[type="submit"]');

let registros = {};
let conectado = false;

function fechaISO(d) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(d);
}

function disponibilidad(dia) {

  if (registros[dia]) {
    return registros[dia];
  }

  const semana = new Date(
    dia + "T12:00:00"
  ).getDay();

  return {
    abierto: semana !== 5 && semana !== 6,
    horarios: [
      { hora: "10:00", ocupado: false },
      { hora: "16:00", ocupado: false }
    ]
  };
}

function informar(texto) {
  estado.hidden = false;
  estado.textContent = texto;
}

function actualizarHoras() {

  const anterior = hora.value;

  hora.replaceChildren();
  hora.disabled = true;
  boton.disabled = true;

  hora.add(new Option("Seleccionar horario", ""));

  if (!conectado) {
    informar("Consultando disponibilidad...");
    return;
  }

  if (!fecha.value) {
    informar("Selecciona una fecha.");
    return;
  }

  if (fecha.value < fechaISO(new Date())) {
    informar("Selecciona una fecha válida.");
    return;
  }

  const datos = disponibilidad(fecha.value);

  if (!datos.abierto) {
    informar("Este día no habrá atención.");
    return;
  }

  const ahora = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Santiago",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(new Date());

  const disponibles = datos.horarios
    .filter(h => !h.ocupado)
    .filter(h =>
      fecha.value !== fechaISO(new Date()) ||
      h.hora > ahora
    )
    .sort((a, b) => a.hora.localeCompare(b.hora));

  if (!disponibles.length) {
    informar("No quedan horarios disponibles para este día.");
    return;
  }

  disponibles.forEach(h => {
    hora.add(new Option(h.hora, h.hora));
  });

  if (disponibles.some(h => h.hora === anterior)) {
    hora.value = anterior;
  }

  hora.disabled = false;
  boton.disabled = !hora.value;

  informar(
    "♡ Horarios disponibles: " + disponibles.length
  );
}

fecha.min = fechaISO(new Date());

fecha.addEventListener("change", actualizarHoras);

hora.addEventListener("change", () => {
  boton.disabled = !conectado || !hora.value;
});

formulario.addEventListener("submit", evento => {

  actualizarHoras();

  if (!conectado || !hora.value || boton.disabled) {
    evento.preventDefault();
    evento.stopImmediatePropagation();
    informar("Selecciona un horario disponible.");
  }

}, true);

actualizarHoras();

onSnapshot(
  collection(db, "agenda"),
  { includeMetadataChanges: true },

  snapshot => {

    registros = {};

    snapshot.forEach(documento => {
      registros[documento.id] = documento.data();
    });

    conectado = !snapshot.metadata.fromCache;

    actualizarHoras();

  },

  error => {

    conectado = false;
    hora.disabled = true;
    boton.disabled = true;

    informar(
      "No se pudo consultar la agenda. Intenta nuevamente."
    );

    console.error(error);

  }
);
