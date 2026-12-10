(function () {
  "use strict";
  function iniciar() {
    const instagram = "https://www.instagram.com/";
    const destacados = instagram + "stories/highlights/";
    const servicios = [
      ["Manicure y uñas", "manicure.webp", destacados + "18038232719831229/"],
      ["Diseño de cejas", "cejas.webp", destacados + "18169713142483174/"],
      ["Lifting de pestañas", "lifting.webp", destacados + "18071318510773596/"],
      ["Maquillaje", "maquillaje.webp", destacados + "18149662750527639/"],
      ["Limpieza facial", "limpieza-facial.webp", destacados + "18140190235608977/"],
      ["Masajes", "masajes.webp", "https://www.instagram.com/s/aGlnaGxpZ2h0OjE4MDM5MDc0ODI1ODk2MzYz?story_media_id=4047303953337603756_30495376838&jplx=MTd1YmJscGswOTdydA=="],
["Mis certificados", "certificados.webp", destacados + "17954773068229046/"],
["Promociones especiales", "promociones.webp", destacados + "18112328174338155/"]
    ];
    let seccion = document.getElementById("servicios");
    if (!seccion) {
          seccion = document.createElement("section");
      seccion.id = "servicios";
      const promociones = document.getElementById("promociones");
      if (promociones) promociones.before(seccion);
      else document.querySelector("footer")?.before(seccion);
      if (!seccion.isConnected) document.body.append(seccion);
    }
    seccion.innerHTML = `
      <h2 class="nachita-titulo">✧ Nuestros servicios ✧</h2>
      <div class="nachita-servicios">
        ${servicios.map(([nombre, imagen, enlace]) => `
          <a href="${enlace}" target="_blank"
             rel="noopener noreferrer" aria-label="${nombre}">
            <img src="${imagen}" alt="${nombre}" loading="lazy">
          </a>
                 `).join("")}
      </div>`;
    const estilo = document.createElement("style");
    estilo.textContent = `
      #servicios {padding:20px 10px;}
      .nachita-titulo {
        text-align:center;color:#ff9bdf;
        font-family:Georgia,serif;font-style:italic;
        text-shadow:0 0 12px #ff39c8;
        font-size:clamp(24px,5vw,42px);
      }
      .nachita-servicios {
        display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;max-width:1000px;margin:auto;
      }
            .nachita-servicios a {
        display:block;border-radius:15px;overflow:hidden;
        transition:transform .2s,filter .2s;
      }
      .nachita-servicios a:hover {
        transform:scale(1.02);filter:brightness(1.1);
      }
      .nachita-servicios img {
        display:block;width:100%;height:auto;
      }`;
    document.head.appendChild(estilo);
    const promoAntigua = document.getElementById("promociones");
if (promoAntigua) promoAntigua.style.display = "none";
document.querySelectorAll('a[href="#promociones"]').forEach(a => {
  a.href = "#servicios";
});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",iniciar);
  else iniciar();
})();
