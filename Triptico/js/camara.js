
/* ========================================
   CÁMARA Y NAVEGACIÓN DEL TRÍPTICO
======================================== */

(() => {

    const animacion = window.tripticoAnimacion;
    const triptico = document.getElementById("triptico");
    const visor = document.querySelector(".visor");

    if (!triptico || !animacion || !visor) {
        console.error("No se pudo inicializar la cámara.");
        return;
    }

    let panelActual = 0;
    let navegando = false;
    let posicionX = 0;

    const totalPaneles = 6;

    const paneles = [
        document.getElementById("exterior-3"),
        document.getElementById("interior-1"),
        document.getElementById("interior-2"),
        document.getElementById("interior-3"),
        document.getElementById("exterior-2"),
        document.getElementById("exterior-1")
    ];

    if (paneles.some(panel => !panel)) {
        console.error("Faltan paneles del tríptico.");
        return;
    }

    const camara = animacion.obtenerCamara();

    if (!camara) {
        console.error("No se encontró la cámara del tríptico.");
        return;
    }

    /* ========================================
       CONFIGURACIÓN DEL ENFOQUE
    ======================================== */

    const configuracion = {
        zoom: 1,
        duracion: 650
    };

    camara.style.transformOrigin = "center center";

    function esperar(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function esperarRenderizado() {
        return new Promise(resolve => {
            requestAnimationFrame(() => {
                requestAnimationFrame(resolve);
            });
        });
    }

    /* ========================================
       APLICAR TRANSFORMACIÓN DE CÁMARA
    ======================================== */

    function aplicarCamara(x, zoom, transicion = true) {

        posicionX = x;

        camara.style.transition = transicion
            ? `transform ${configuracion.duracion}ms cubic-bezier(.22,.61,.36,1)`
            : "none";

        camara.style.transform =
            `translateX(${x}px) scale(${zoom})`;
    }

    /* ========================================
       CALCULAR CENTRO DEL PANEL
    ======================================== */

    function calcularDesplazamiento(panel) {

        const visorRect = visor.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();

        const centroVisor =
            visorRect.left + visorRect.width / 2;

        const centroPanel =
            panelRect.left + panelRect.width / 2;

        return (centroVisor - centroPanel) / configuracion.zoom;
    }

    /* ========================================
       ENFOCAR PANEL
    ======================================== */

    async function enfocar(indice) {

        if (indice < 0 || indice >= totalPaneles) return;

        panelActual = indice;

        paneles.forEach(panel => {
            panel.classList.remove("panel-activo");
        });

        const panel = paneles[indice];

        panel.classList.add("panel-activo");

        /* La portada utiliza la vista general. */

        if (indice === 0) {

            visor.classList.remove("modo-enfoque");

            aplicarCamara(0, 1, true);

            return;
        }

        /* Activar el modo de enfoque. */

        visor.classList.add("modo-enfoque");

        /* Esperar el cambio de dimensiones del visor. */

        await esperar(configuracion.duracion);
        await esperarRenderizado();

        /* Calcular el desplazamiento desde la posición
           actual de la cámara, sin reiniciarla. */

        const desplazamiento = calcularDesplazamiento(panel);

        /* Desplazarse directamente hasta el destino. */

        aplicarCamara(
            posicionX + desplazamiento,
            configuracion.zoom,
            true
        );

        await esperar(configuracion.duracion);
    }

    /* ========================================
       ALEJAR CÁMARA
    ======================================== */

    async function alejar() {

        aplicarCamara(0, 1, true);

        await esperar(configuracion.duracion);
    }

    /* ========================================
       NAVEGACIÓN
    ======================================== */

    async function irA(indice) {

        if (indice < 0 || indice >= totalPaneles) return;
        if (navegando) return;

        navegando = true;

        try {

            const anterior = panelActual;

            /* REGRESAR DE INTERIOR 1 A PORTADA */

            if (anterior === 1 && indice === 0) {

                await alejar();

                if (animacion.getExterior()) {
                    await animacion.voltear();
                }

                if (animacion.estaAbierto()) {
                    await animacion.cerrar();
                }

                enfocarVisual(0);

                return;
            }

            /* PORTADA */

            if (indice === 0) {

                if (animacion.getExterior()) {
                    await animacion.voltear();
                }

                if (animacion.estaAbierto()) {
                    await animacion.cerrar();
                }

            }

            /* INTERIOR */

            else if (indice >= 1 && indice <= 3) {

                if (animacion.getExterior()) {
                    await animacion.voltear();
                }

                if (!animacion.estaAbierto()) {
                    await animacion.abrir();
                }

            }

            /* EXTERIOR */

            else {

                if (!animacion.estaAbierto()) {
                    await animacion.abrir();
                }

                if (!animacion.getExterior()) {
                    await animacion.voltear();
                }

            }

            await enfocar(indice);

        } finally {

            navegando = false;

        }
    }

    /* ========================================
       ACTUALIZACIÓN VISUAL SIN ANIMACIÓN
    ======================================== */

    function enfocarVisual(indice) {

        panelActual = indice;

        paneles.forEach(panel => {
            panel.classList.remove("panel-activo");
        });

        paneles[indice].classList.add("panel-activo");

        visor.classList.remove("modo-enfoque");

        aplicarCamara(0, 1, false);
    }

    /* ========================================
       SIGUIENTE Y ANTERIOR
    ======================================== */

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

    /* ========================================
       RESTABLECER
    ======================================== */

    async function restablecer() {

        await irA(0);

    }

    /* ========================================
       API PÚBLICA
    ======================================== */

    window.tripticoCamara = {

        enfocar,
        irA,
        siguiente,
        anterior,
        restablecer,

        actualizarVista: () => enfocar(panelActual),

        obtenerPanel: () => panelActual,

        obtenerTotal: () => totalPaneles

    };

    /* ========================================
       INICIALIZACIÓN
    ======================================== */

    enfocarVisual(0);

})();
