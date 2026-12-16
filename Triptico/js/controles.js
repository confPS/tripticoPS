/* ========================================
   CONTROLES DEL TRÍPTICO (BOTONES, TECLADO Y TÁCTIL)
======================================== */

(() => {

    const camara = window.tripticoCamara;
    const visor = document.querySelector(".visor");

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

    function actualizarIndicador() {
        const panel = camara.obtenerPanel();
        indicador.textContent = `${panel + 1} de 6 · ${nombres[panel]}`;
        btnAnterior.disabled = panel === 0;
        btnSiguiente.disabled = panel === 5;
    }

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

    // Navegación por teclado
    window.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
            navegar(() => camara.anterior());
        } else if (e.key === "ArrowRight") {
            navegar(() => camara.siguiente());
        }
    });

    // Navegación táctil (swipe horizontal en móviles)
    if (visor) {
        let toqueInicioX = 0;
        let toqueInicioY = 0;

        visor.addEventListener("touchstart", (e) => {
            if (e.touches.length !== 1) return;
            toqueInicioX = e.touches[0].clientX;
            toqueInicioY = e.touches[0].clientY;
        }, { passive: true });

        visor.addEventListener("touchend", (e) => {
            if (e.changedTouches.length !== 1) return;
            const dx = e.changedTouches[0].clientX - toqueInicioX;
            const dy = e.changedTouches[0].clientY - toqueInicioY;

            // Solo activar si el deslizamiento es claramente horizontal (> 40px)
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx < 0) {
                    navegar(() => camara.siguiente());
                } else {
                    navegar(() => camara.anterior());
                }
            }
        }, { passive: true });
    }

    actualizarIndicador();

})();
