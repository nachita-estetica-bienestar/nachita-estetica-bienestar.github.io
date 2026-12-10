(function () {
  "use strict";

  const base = "https://www.instagram.com/stories/highlights/";

  const destacados = [
    {
      nombre: "💅 Manicure y uñas",
      id: "18038232719831229"
    },
    {
      nombre: "✨ Diseño y laminado de cejas",
      id: "18169713142483174"
    },
    {
      nombre: "♡ Lifting de pestañas",
      id: "18071318510773596"
    },
    {
      nombre: "💄 Maquillajes",
      id: "18149662750527639"
    },
    {
      nombre: "🌸 Limpieza facial",
      id: "18140190235608977"
    },
    {
      nombre: "✧ Promociones especiales",
      id: "18112328174338155"
    },
    {
      nombre: "🎓 Certificados",
      id: "17954773068229046"
    }
  ];

  function iniciar() {

    const contenedor =
      document.getElementById("instagram-servicios");

    if (!contenedor) return;

    const estilo = document.createElement("style");

    estilo.textContent = `
      #instagram-servicios {
        display:grid;
        gap:16px;
        max-width:650px;
        margin:25px auto;
      }

      .instagram-boton {
        display:flex;
        align-items:center;
        justify-content:space-between;
        padding:20px;
        background:#201229;
        color:#ffb8df;
        border:1px solid #c49aff;
        border-radius:18px;
        text-decoration:none;
        font-size:17px;
        box-shadow:0 0 12px #a855f733;
        transition:0.3s;
      }

      .instagram-boton:hover {
        background:#39204b;
        box-shadow:0 0 18px #ff45c8;
      }
    `;

    document.head.appendChild(estilo);

    contenedor.replaceChildren();

    destacados.forEach(servicio => {

      const boton = document.createElement("a");

      boton.className = "instagram-boton";
      boton.href = base + servicio.id + "/";
      boton.target = "_blank";
      boton.rel = "noopener noreferrer";

      const nombre = document.createElement("span");
      nombre.textContent = servicio.nombre;

      const flecha = document.createElement("span");
      flecha.textContent = "›";

      boton.append(nombre, flecha);

      contenedor.appendChild(boton);

    });

  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }

})();
