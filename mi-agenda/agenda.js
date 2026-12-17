import { auth, db, UID_NACHITA } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  collection,
  doc,
  setDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const $ = id => document.getElementById(id);

function fechaISO(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const convertirFecha = fecha => new Date(fecha + "T12:00:00");
const hoy = fechaISO(new Date());

let registros = {};
let seleccion = hoy;
let mesActual = convertirFecha(hoy);
let borrador;
let autorizada = false;
let conectado = false;
let cambios = false;

function disponibilidad(fecha) {
  if (registros[fecha]) {
    return JSON.parse(JSON.stringify(registros[fecha]));
  }

  const dia = convertirFecha(fecha).getDay();

  return {
    abierto: dia !== 5 && dia !== 6,
    horarios: [
      { hora: "10:00", ocupado: false },
      { hora: "16:00", ocupado: false }
    ]
  };
}

function nombreFecha(fecha) {
  return convertirFecha(fecha).toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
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

  const inicio = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = new Date(y, m + 1, 0).getDate();

  for (let i = 0; i < inicio; i++) {
    calendario.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= total; d++) {
    const fecha = fechaISO(new Date(y, m, d));
    const datos = disponibilidad(fecha);
    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "dia";
    boton.textContent = d;

    if (fecha < hoy) {
      boton.classList.add("pasado");
      boton.disabled = true;
    } else if (!datos.abierto) {
      boton.classList.add("cerrado");
    } else if (!datos.horarios.some(h => !h.ocupado)) {
      boton.classList.add("ocupado");
    } else {
      boton.classList.add("disponible");
    }

    if (fecha === seleccion) {
      boton.classList.add("seleccionado");
    }

    boton.onclick = () => seleccionarFecha(fecha);
    calendario.appendChild(boton);
  }
}

function seleccionarFecha(fecha, forzar = false) {
  if (!fecha || fecha < hoy) return;

  if (!forzar && cambios &&
      !confirm("¿Descartar los cambios sin guardar?")) {
    $("fecha").value = seleccion;
    return;
  }

  seleccion = fecha;
  mesActual = convertirFecha(fecha);
  borrador = disponibilidad(fecha);
  cambios = false;

  $("fecha").value = fecha;
  $("fechaSeleccionada").textContent = nombreFecha(fecha);
  $("atender").checked = borrador.abierto;
  $("mensaje").textContent = "";

  dibujarCalendario();
  dibujarHorarios();
  vistaPublica();
}

function dibujarHorarios() {
  const lista = $("listaHorarios");
  lista.innerHTML = "";

  $("editorHorarios").hidden = !borrador.abierto;

  borrador.horarios.forEach((horario, i) => {
    const fila = document.createElement("div");
    fila.className = "fila-horario";

    const hora = document.createElement("input");
    hora.type = "time";
    hora.value = horario.hora;
    hora.disabled = !autorizada;

    hora.onchange = () => {
      horario.hora = hora.value;
      cambios = true;
    };

    const etiqueta = document.createElement("label");
    const ocupado = document.createElement("input");

    ocupado.type = "checkbox";
    ocupado.checked = horario.ocupado;
    ocupado.disabled = !autorizada;

    ocupado.onchange = () => {
      horario.ocupado = ocupado.checked;
      cambios = true;
    };

    etiqueta.append(ocupado, " Ocupado");

    const eliminar = document.createElement("button");
    eliminar.type = "button";
    eliminar.className = "eliminar";
    eliminar.textContent = "Eliminar";
    eliminar.disabled = !autorizada;

    eliminar.onclick = () => {
      borrador.horarios.splice(i, 1);
      cambios = true;
      dibujarHorarios();
    };

    fila.append(hora, etiqueta, eliminar);
    lista.appendChild(fila);
  });
}

function vistaPublica() {
  const contenedor = $("vistaClientas");
  contenedor.innerHTML = "";

  $("fechaPublica").textContent = nombreFecha(seleccion);

  if (!conectado) {
    contenedor.textContent = "Cargando disponibilidad...";
    return;
  }

  const datos = disponibilidad(seleccion);

  if (!datos.abierto) {
    contenedor.textContent = "Día sin atención";
    return;
  }

  if (!datos.horarios.length) {
    contenedor.textContent = "Sin horarios disponibles";
    return;
  }

  datos.horarios.forEach(h => {
    const elemento = document.createElement("div");
    elemento.className = "hora-publica";

    elemento.textContent = h.hora +
      (h.ocupado ? " — Ocupado" : " — Disponible");

    contenedor.appendChild(elemento);
  });
}

$("atender").onchange = () => {
  if (!autorizada) return;

  borrador.abierto = $("atender").checked;
  cambios = true;
  dibujarHorarios();
};

$("agregarHorario").onclick = () => {
  if (!autorizada) return;

  borrador.horarios.push({
    hora: "",
    ocupado: false
  });

  cambios = true;
  dibujarHorarios();
};

$("guardar").onclick = async () => {
  if (!autorizada || !conectado) return;

  const horas = borrador.horarios.map(h => h.hora);

  if (horas.some(h => !h)) {
    $("mensaje").textContent = "Completa todos los horarios.";
    return;
  }

  if (new Set(horas).size !== horas.length) {
    $("mensaje").textContent = "Hay horarios repetidos.";
    return;
  }

  const fecha = seleccion;

  const datos = {
    abierto: borrador.abierto,
    horarios: borrador.horarios
      .map(h => ({
        hora: h.hora,
        ocupado: h.ocupado
      }))
      .sort((a, b) => a.hora.localeCompare(b.hora))
  };

  $("guardar").disabled = true;

  try {
    await setDoc(doc(db, "agenda", fecha), datos);

    registros[fecha] = datos;

    if (seleccion === fecha) {
      cambios = false;
      seleccionarFecha(fecha, true);
      $("mensaje").textContent = "✓ Agenda guardada correctamente.";
    }

  } catch (error) {
    $("mensaje").textContent =
      "No se pudo guardar: " + error.message;
  } finally {
    $("guardar").disabled = !autorizada || !conectado;
  }
};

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

$("fecha").onchange = () => {
  seleccionarFecha($("fecha").value);
};

$("formLogin").onsubmit = async evento => {
  evento.preventDefault();

  try {
    await signInWithEmailAndPassword(
      auth,
      $("correo").value.trim(),
      $("contrasena").value
    );

    $("contrasena").value = "";

  } catch {
    $("mensajeLogin").textContent =
      "No se pudo ingresar. Revisa tus datos.";
  }
};

$("cerrarSesion").onclick = async () => {
  if (cambios &&
      !confirm("¿Salir sin guardar los cambios?")) return;

  await signOut(auth);
};

$("recuperarClave").onclick = async () => {
  const correo = $("correo").value.trim();

  if (!correo) {
    $("mensajeLogin").textContent =
      "Escribe primero tu correo.";
    return;
  }

  try {
    await sendPasswordResetEmail(auth, correo);

    $("mensajeLogin").textContent =
      "Si la cuenta existe, revisa tu correo.";

  } catch {
    $("mensajeLogin").textContent =
      "No se pudo enviar la solicitud.";
  }
};

onAuthStateChanged(auth, usuario => {
  autorizada = usuario?.uid === UID_NACHITA;

  $("panelAdmin").hidden = !autorizada;
  $("panelLogin").hidden = autorizada;
  $("guardar").disabled = !autorizada || !conectado;

  if (usuario && !autorizada) {
    $("mensajeLogin").textContent =
      "Esta cuenta no tiene permisos de edición.";
    signOut(auth).catch(console.error);
  }

  if (autorizada) {
    $("mensajeLogin").textContent = "";
  }

  seleccionarFecha(seleccion, true);
});

onSnapshot(collection(db, "agenda"), snapshot => {
  registros = {};

  snapshot.forEach(documento => {
    registros[documento.id] = documento.data();
  });

  conectado = true;
  $("guardar").disabled = !autorizada;

  if (!cambios) {
    borrador = disponibilidad(seleccion);
    $("atender").checked = borrador.abierto;
    dibujarHorarios();
  }

  dibujarCalendario();
  vistaPublica();

}, error => {
  conectado = false;
  $("guardar").disabled = true;
  $("vistaClientas").textContent =
    "No se pudo consultar la disponibilidad.";
  console.error(error);
});

seleccionarFecha(hoy, true);
