
/* ========================================
   ANIMACIÓN DEL TRÍPTICO
   Adaptación del Tri-fold Leaflet
   Animacious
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

    // Contenido original de las seis caras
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

    // Estado de la animación
    const estado = {
        derecha: 1,
        izquierda: 1,
        exterior: false,
        animando: false
    };

    let lineaTiempo = null;

    const reducido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* ========================================
       CONSTRUIR ESTRUCTURA 3D
    ======================================== */

    const camara = document.createElement("div");
    camara.className = "tfl-camera";

    const hoja = document.createElement("div");
    hoja.className = "tfl-sheet";

    camara.appendChild(hoja);

    triptico.replaceChildren(camara);


    // Crear una cara de papel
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

        const sombra = document.createElement("div");

        sombra.className = "tfl-shade";

        cara.appendChild(sombra);

        return cara;
    }


    // Crear panel central
    const centro = document.createElement("div");

    centro.className = "tfl-mid";

    centro.appendChild(
        crearCara(paneles.interior[1])
    );

    centro.appendChild(
        crearCara(paneles.exterior[1], true)
    );


    // Crear solapa derecha
    const derecha = document.createElement("div");

    derecha.className = "tfl-flap r";

    derecha.appendChild(
        crearCara(paneles.interior[2])
    );

    derecha.appendChild(
        crearCara(paneles.exterior[0], true)
    );


    // Crear solapa izquierda
    const izquierda = document.createElement("div");

    izquierda.className = "tfl-flap l";

    izquierda.appendChild(
        crearCara(paneles.interior[0])
    );

    izquierda.appendChild(
        crearCara(paneles.exterior[2], true)
    );


    // Orden de profundidad
    hoja.appendChild(centro);
    hoja.appendChild(derecha);
    hoja.appendChild(izquierda);


    /* ========================================
       ESTILOS INTERNOS 3D
    ======================================== */

    const estilos = document.createElement("style");

    estilos.textContent = `

        .tfl-camera {
            position: absolute;
            top: 0;
            left: 0;

            width: 100%;
            height: 100%;

            transform-origin: center center;
            transform-style: preserve-3d;

            transition: transform 0.65s ease;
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
            width: 33.333%;
            transform-style: preserve-3d;
        }

        .tfl-mid {
            left: 33.333%;
        }

        .tfl-flap.r {
            left: 66.666%;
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
            overflow: visible;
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
            background: linear-gradient(
                90deg,
                rgba(0,0,0,.12),
                rgba(0,0,0,.40)
            );
        }

        .tfl-flap.l .tfl-shade {
            background: linear-gradient(
                270deg,
                rgba(0,0,0,.12),
                rgba(0,0,0,.40)
            );
        }

        /* Eliminar sombras del reverso */
         .tfl-face.back .tfl-shade {
             display: none !important;
         }

    `;

    document.head.appendChild(estilos);


    /* ========================================
       SOMBRAS Y TRANSFORMACIONES
    ======================================== */

    const sombras = {
        derechaFrente: derecha.children[0].lastChild,
        derechaReverso: derecha.children[1].lastChild,

        izquierdaFrente: izquierda.children[0].lastChild,
        izquierdaReverso: izquierda.children[1].lastChild
    };


    function dibujar() {

        derecha.style.transform =
            `translateZ(1px) rotateY(${-180 * estado.derecha}deg)`;

        izquierda.style.transform =
            `translateZ(2px) rotateY(${180 * estado.izquierda}deg)`;

        hoja.style.transform = 
            `rotateX(0deg) rotateY(${estado.exterior ? 180 : 0}deg)`;


        sombras.derechaFrente.style.opacity =
            Math.sin(estado.derecha * Math.PI / 2) * 0.9;

        sombras.derechaReverso.style.opacity =
            (1 - estado.derecha) * 0.6;

        sombras.izquierdaFrente.style.opacity =
            Math.sin(estado.izquierda * Math.PI / 2) * 0.9;

        sombras.izquierdaReverso.style.opacity =
            Math.cos(estado.izquierda * Math.PI / 2) *
            0.6 * (1 - estado.izquierda);

    }


    /* ========================================
       EJECUTAR ANIMACIONES
    ======================================== */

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

            const configuracion = {

                defaults: {
                    duration: duracion,
                    ease: "inOut(3)"
                },

                onUpdate: dibujar,

                onComplete: finalizar

            };

            lineaTiempo = anime.createTimeline(configuracion);

            if (abrir) {

                // Primero se abre la solapa izquierda
                lineaTiempo.add(
                    estado,
                    { izquierda: 0 },
                    0
                );

                // Después se abre la derecha
                lineaTiempo.add(
                    estado,
                    { derecha: 0 },
                    "-=150"
                );

            } else {

                // Primero se cierra la derecha
                lineaTiempo.add(
                    estado,
                    { derecha: 1 },
                    0
                );

                // Finalmente se cierra la izquierda
                lineaTiempo.add(
                    estado,
                    { izquierda: 1 },
                    "-=150"
                );

            }

        });

    }


    /* ========================================
       API PÚBLICA
    ======================================== */

    function estaAbierto() {

        return estado.derecha < 0.01 &&
               estado.izquierda < 0.01;

    }


    async function abrir() {

        if (estaAbierto()) return;

        await animar(true);

    }


    async function cerrar() {

        if (!estaAbierto()) {

            if (estado.derecha > 0.99 &&
                estado.izquierda > 0.99) return;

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


    // Estado inicial: tríptico cerrado
    dibujar();


    window.tripticoAnimacion = {

        abrir,
        cerrar,
        voltear,
        estaAbierto,

        getExterior: () => estado.exterior,

        getAnimando: () => estado.animando,

        obtenerEstado: () => ({
            ...estado
        }),

        obtenerCamara: () => camara

    };

})();
