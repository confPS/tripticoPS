/* ========================================
   ANIMACIÓN DEL TRÍPTICO
   Adaptación del Tri-fold Leaflet
======================================== */

(() => {

    const triptico = document.getElementById("triptico");
    if (!triptico) return;

    if (!window.anime) {
        console.error("No se pudo cargar Anime.js.");
        return;
    }

    const anime = window.anime;
    const duracion = 850;

    const paneles = {
        interior: [
            document.getElementById("interior-1"),
            document.getElementById("interior-2"),
            document.getElementById("interior-3")
        ],
        exterior: [
            document.getElementById("exterior-1"),
            document.getElementById("exterior-2"),
            document.getElementById("exterior-3")
        ]
    };

    if (Object.values(paneles).flat().some(p => !p)) {
        console.error("Faltan paneles del tríptico.");
        return;
    }

    const estado = {
        derecha: 1,
        izquierda: 1,
        exterior: false,
        animando: false
    };

    let lineaTiempo = null;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const camara = document.createElement("div");
    camara.className = "tfl-camera";

    const hoja = document.createElement("div");
    hoja.className = "tfl-sheet";

    camara.appendChild(hoja);
    triptico.replaceChildren(camara);

    function crearCara(contenido, reverso = false) {
        const cara = document.createElement("div");
        cara.className = "tfl-face";

        if (reverso) {
            cara.classList.add("back");
        }

        if (contenido) {
            contenido.style.position = "absolute";
            contenido.style.inset = "0";
            contenido.style.width = "100%";
            contenido.style.height = "100%";
            contenido.style.boxSizing = "border-box";
            cara.appendChild(contenido);
        }

        if (!reverso) {
            const sombra = document.createElement("div");
            sombra.className = "tfl-shade";
            cara.appendChild(sombra);
        }

        return cara;
    }

    const centro = document.createElement("div");
    centro.className = "tfl-mid";
    centro.appendChild(crearCara(paneles.interior[1]));
    centro.appendChild(crearCara(paneles.exterior[1], true));

    const derecha = document.createElement("div");
    derecha.className = "tfl-flap r";
    derecha.appendChild(crearCara(paneles.interior[2]));
    derecha.appendChild(crearCara(paneles.exterior[0], true));

    const izquierda = document.createElement("div");
    izquierda.className = "tfl-flap l";
    izquierda.appendChild(crearCara(paneles.interior[0]));
    izquierda.appendChild(crearCara(paneles.exterior[2], true));

    hoja.appendChild(centro);
    hoja.appendChild(derecha);
    hoja.appendChild(izquierda);

    const estilos = document.createElement("style");
    estilos.textContent = `
        .tfl-camera {
            position: absolute;
            top: 0;
            left: -100%;
            width: 300%;
            height: 100%;
            transform-origin: center center;
            transform-style: preserve-3d;
            transition: transform 0.65s cubic-bezier(.22,.61,.36,1);
        }

        .tfl-sheet {
            position: absolute;
            inset: 0;
            transform-style: preserve-3d;
        }

        .tfl-mid,
        .tfl-flap {
            position: absolute;
            top: 0;
            bottom: 0;
            width: 33.3333%;
            transform-style: preserve-3d;
        }

        .tfl-mid {
            left: 33.3333%;
        }

        .tfl-flap.r {
            left: 66.6666%;
            transform-origin: 0 50%;
        }

        .tfl-flap.l {
            left: 0;
            transform-origin: 100% 50%;
        }

        .tfl-face {
            position: absolute;
            inset: 0;
            overflow: hidden;
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
            box-sizing: border-box;
        }

        .tfl-face.back {
            transform: rotateY(180deg);
        }

        .tfl-shade {
            position: absolute;
            inset: 0;
            opacity: 0;
            pointer-events: none;
        }

        .tfl-flap.r .tfl-shade {
            background: linear-gradient(90deg, rgba(0,0,0,.10), rgba(0,0,0,.32));
        }

        .tfl-flap.l .tfl-shade {
            background: linear-gradient(270deg, rgba(0,0,0,.10), rgba(0,0,0,.32));
        }

        .tfl-face.back .tfl-shade {
            display: none !important;
        }
    `;
    document.head.appendChild(estilos);

    const sombraDerechaFrente = derecha.children[0].querySelector(".tfl-shade");
    const sombraIzquierdaFrente = izquierda.children[0].querySelector(".tfl-shade");

    function dibujar() {
        derecha.style.transform =
            `translateZ(1px) rotateY(${-180 * estado.derecha}deg)`;

        izquierda.style.transform =
            `translateZ(2px) rotateY(${180 * estado.izquierda}deg)`;

        hoja.style.transform =
            `rotateX(0deg) rotateY(${estado.exterior ? 180 : 0}deg)`;

        if (sombraDerechaFrente) {
            sombraDerechaFrente.style.opacity =
                Math.sin(estado.derecha * Math.PI / 2) * 0.9;
        }

        if (sombraIzquierdaFrente) {
            sombraIzquierdaFrente.style.opacity =
                Math.sin(estado.izquierda * Math.PI / 2) * 0.9;
        }
    }

    function animar(abrir) {
        if (lineaTiempo) {
            lineaTiempo.pause();
        }

        if (reducido) {
            estado.derecha = abrir ? 0 : 1;
            estado.izquierda = abrir ? 0 : 1;
            estado.animando = false;
            dibujar();
            return Promise.resolve();
        }

        estado.animando = true;

        return new Promise(resolve => {
            const finalizar = () => {
                estado.animando = false;
                lineaTiempo = null;
                dibujar();
                resolve();
            };

            lineaTiempo = anime.createTimeline({
                defaults: { duration: duracion, ease: "inOut(3)" },
                onUpdate: dibujar,
                onComplete: finalizar
            });

            if (abrir) {
                lineaTiempo.add(estado, { izquierda: 0 }, 0);
                lineaTiempo.add(estado, { derecha: 0 }, "-=150");
            } else {
                lineaTiempo.add(estado, { derecha: 1 }, 0);
                lineaTiempo.add(estado, { izquierda: 1 }, "-=150");
            }
        });
    }

    function estaAbierto() {
        return estado.derecha < 0.01 && estado.izquierda < 0.01;
    }

    async function abrir() {
        if (estaAbierto()) return;
        await animar(true);
    }

    async function cerrar() {
        if (!estaAbierto()) {
            if (estado.derecha > 0.99 && estado.izquierda > 0.99) return;
        }
        await animar(false);
    }

    async function voltear() {
        if (!estaAbierto()) {
            await abrir();
        }
        estado.exterior = !estado.exterior;
        dibujar();
    }

    dibujar();

    window.tripticoAnimacion = {
        abrir,
        cerrar,
        voltear,
        estaAbierto,
        getExterior: () => estado.exterior,
        getAnimando: () => estado.animando,
        obtenerEstado: () => ({ ...estado }),
        obtenerCamara: () => camara
    };

})();
