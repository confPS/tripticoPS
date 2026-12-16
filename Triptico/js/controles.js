
/* ========================================
   CONTROLES DEL TRÍPTICO
======================================== */

(() => {

    const camara = window.tripticoCamara;

    if (!camara) {
        console.error("No se pudo inicializar la navegación.");
        return;
    }

    const btnAnterior = document.getElementById("btnAnterior");
    const btnSiguiente = document.getElementById("btnSiguiente");
    const indicador = document.getElementById("indicadorPanel");

    const nombres = [
        "Portada",
        "Interior 1",
        "Interior 2",
        "Interior 3",
        "Solapa exterior",
        "Contraportada"
    ];

    let navegando = false;


    /* ========================================
       ACTUALIZAR INTERFAZ
    ======================================== */

    function actualizarIndicador() {

        const panel = camara.obtenerPanel();

        indicador.textContent =
            `${panel + 1} de 6 · ${nombres[panel]}`;

        btnAnterior.disabled = panel === 0;
        btnSiguiente.disabled = panel === 5;

    }


    /* ========================================
       NAVEGACIÓN
    ======================================== */

    async function navegar(accion) {

        if (navegando) return;

        navegando = true;

        btnAnterior.disabled = true;
        btnSiguiente.disabled = true;

        try {

            await accion();

        } finally {

            navegando = false;

            actualizarIndicador();

        }

    }


    btnAnterior.addEventListener("click", () => {

        navegar(() => camara.anterior());

    });


    btnSiguiente.addEventListener("click", () => {

        navegar(() => camara.siguiente());

    });


    /* ========================================
       INICIALIZACIÓN
    ======================================== */

    actualizarIndicador();

})();
