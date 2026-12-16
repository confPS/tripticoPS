/* ========================================
   CÁMARA Y NAVEGACIÓN DEL TRÍPTICO
   Zoom consistente en todos los paneles
======================================== */

(() => {

    const animacion = window.tripticoAnimacion;
    const triptico = document.getElementById("triptico");
    const visor = document.querySelector(".visor");

    if (!triptico || !animacion || !visor) {
        console.error("No se pudo inicializar la cámara.");
        return;
    }

    const camara = animacion.obtenerCamara();
    if (!camara) {
        console.error("No se encontró la cámara del tríptico.");
        return;
    }

    let panelActual = 0;
    let navegando = false;

    const totalPaneles = 6;

    // Desplazamiento porcentual relativo a .tfl-camera (que mide 300% del visor):
    //   0%        -> centro (Portada cerrada, Interior 2, Solapa exterior)
    //  +33.3333%  -> columna izquierda (Interior 1, Contraportada)
    //  -33.3333%  -> columna derecha (Interior 3)
    const DESPLAZAMIENTOS = [
        0,          // 0: Portada (cerrada sobre el centro)
        33.3333,    // 1: Interior 1 (izquierda)
        0,          // 2: Interior 2 (centro)
        -33.3333,   // 3: Interior 3 (derecha)
        0,          // 4: Solapa exterior (centro al voltear)
        33.3333     // 5: Contraportada (izquierda al voltear)
    ];

    function aplicarPosicion(indice, transicion = true) {
        const xPct = DESPLAZAMIENTOS[indice] ?? 0;

        camara.style.transition = transicion
            ? "transform 0.65s cubic-bezier(.22,.61,.36,1)"
            : "none";

        camara.style.transform = `translateX(${xPct}%)`;
    }

    async function irA(indice) {
        if (indice < 0 || indice >= totalPaneles) return;
        if (navegando) return;

        navegando = true;

        try {
            if (indice === 0) {
                aplicarPosicion(0, true);
                if (animacion.getExterior()) {
                    await animacion.voltear();
                }
                if (animacion.estaAbierto()) {
                    await animacion.cerrar();
                }
            } else if (indice >= 1 && indice <= 3) {
                if (animacion.getExterior()) {
                    await animacion.voltear();
                }
                if (!animacion.estaAbierto()) {
                    await animacion.abrir();
                }
                aplicarPosicion(indice, true);
            } else {
                if (!animacion.estaAbierto()) {
                    await animacion.abrir();
                }
                if (!animacion.getExterior()) {
                    await animacion.voltear();
                }
                aplicarPosicion(indice, true);
            }

            panelActual = indice;
        } finally {
            navegando = false;
        }
    }

    async function siguiente() {
        if (panelActual < totalPaneles - 1) {
            await irA(panelActual + 1);
        }
    }

    async function anterior() {
        if (panelActual > 0) {
            await irA(panelActual - 1);
        }
    }

    async function restablecer() {
        await irA(0);
    }

    window.tripticoCamara = {
        irA,
        siguiente,
        anterior,
        restablecer,
        obtenerPanel: () => panelActual,
        obtenerTotal: () => totalPaneles
    };

    aplicarPosicion(0, false);

})();
