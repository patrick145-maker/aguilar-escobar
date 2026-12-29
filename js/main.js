const menu = document.getElementById("menu");
const catalogo = document.getElementById("catalogo");
const bs = n => "Bs " + n.toLocaleString("de-DE", { minimumFractionDigits: 2, useGrouping: "always" });

function boton(id, texto) {
  menu.insertAdjacentHTML("beforeend",
    `<button type="button" data-id="${id}" aria-pressed="false">${texto}</button>`);
}

boton("todos", "Todos");
secciones.forEach(({ id, titulo, color, productos }) => {
  boton(id, titulo);
  const tarjetas = productos.map(p => `
    <article class="producto">
      <div class="foto"><img src="${p.foto}" alt="${p.nombre}" loading="lazy"></div>
      <h4>${p.nombre}</h4>
      <p class="precio">${bs(p.precio)} ${p.antes ? `<del>${bs(p.antes)}</del>` : ""}</p>
      <p class="${p.disponible ? "si" : "no"}">${p.disponible ? "Disponible" : "No disponible"}</p>
    </article>`).join("");
  catalogo.insertAdjacentHTML("beforeend", `
    <section id="${id}" style="--color:${color}">
      <h3>${titulo}</h3>
      <div class="rejilla">${tarjetas}</div>
    </section>`);
});

function mostrar(id) {
  catalogo.querySelectorAll("section").forEach(s => s.hidden = id !== "todos" && s.id !== id);
  menu.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
}
menu.addEventListener("click", e => { if (e.target.dataset.id) mostrar(e.target.dataset.id); });
mostrar("todos");

// ---------- Consulta por WhatsApp ----------
const TELEFONO = "59171526252";
const $ = id => document.getElementById(id);
const porFoto = Object.fromEntries(secciones.flatMap(s => s.productos).map(p => [p.foto, p]));
const codigo = p => p.foto.split("/").pop().split(".")[0].toUpperCase();
let elegido;

catalogo.querySelectorAll(".producto").forEach(tarjeta => {
  const p = porFoto[tarjeta.querySelector("img").getAttribute("src")];
  tarjeta.insertAdjacentHTML("beforeend",
    `<p class="codigo">Código ${codigo(p)}</p>
     <button type="button" class="pedir" data-foto="${p.foto}">Pedir información</button>`);
});

function actualizarEnlace() {
  let texto = `${$("c-mensaje").value.trim()}\n\nProducto: ${elegido.nombre}\nCódigo: ${codigo(elegido)}\nPrecio: ${bs(elegido.precio)}`;
  // El enlace de la foto solo sirve cuando la página está publicada en internet
  if (location.protocol.startsWith("http") && !["localhost", "127.0.0.1"].includes(location.hostname)) {
    texto += `\nFoto: ${new URL(elegido.foto, location.href).href}`;
  }
  $("c-enviar").href = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
}

catalogo.addEventListener("click", e => {
  if (!e.target.matches(".pedir")) return;
  elegido = porFoto[e.target.dataset.foto];
  $("c-foto").src = elegido.foto;
  $("c-foto").alt = elegido.nombre;
  $("c-nombre").textContent = elegido.nombre;
  $("c-precio").textContent = bs(elegido.precio);
  $("c-mensaje").value = elegido.disponible
    ? `Hola, quiero más información acerca de este producto: ${elegido.nombre}.`
    : `Hola, quiero saber cuándo estará disponible este producto: ${elegido.nombre}.`;
  $("antes").hidden = false;
  $("despues").hidden = true;
  actualizarEnlace();
  $("consulta").showModal();
});

$("c-mensaje").addEventListener("input", actualizarEnlace);
$("c-enviar").addEventListener("click", () => { $("antes").hidden = true; $("despues").hidden = false; });
document.querySelector(".cerrar").addEventListener("click", () => $("consulta").close());

// ---------- Conexión con Google Sheets ----------
// Pega entre las comillas la dirección de tu aplicación web (termina en /exec)
const HOJA_URL = "https://script.google.com/macros/s/AKfycbyrKy-LMU5OXAL4EZLpkaWLGEa9Av3J2LZgfG4vxLBksfp9gfDNKvvO2rszDD0lxNbk4w/exec";

if (HOJA_URL) {
  fetch(HOJA_URL)
    .then(r => r.json())
    .then(filas => {
      const datos = Object.fromEntries(filas.map(f => [f.codigo, f]));
      catalogo.querySelectorAll(".producto").forEach(tarjeta => {
        const p = porFoto[tarjeta.querySelector("img").getAttribute("src")];
        const d = datos[codigo(p)];
        if (!d) return;
        if (d.precio !== p.precio) delete p.antes;
        p.nombre = d.nombre;
        p.precio = d.precio;
        if (d.disponible !== null) p.disponible = d.disponible;
        tarjeta.querySelector("h4").textContent = p.nombre;
        tarjeta.querySelector(".precio").textContent = bs(p.precio);
        const estado = tarjeta.querySelector(".si, .no");
        estado.className = p.disponible ? "si" : "no";
        estado.textContent = p.disponible ? "Disponible" : "No disponible";
      });
    })
    .catch(() => console.warn("No se pudo leer la hoja; se muestran los datos guardados."));
}
