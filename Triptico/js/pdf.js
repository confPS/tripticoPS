
/* ========================================
   CARGA DEL PDF DEL TRÍPTICO
   Renderizado mediante PDF.js
======================================== */

(() => {

    /* ========================================
       CONFIGURACIÓN
    ======================================== */

    const RUTA_PDF = "documento/triptico.pdf";

    const paneles = {
        exterior: [
            document.getElementById("exterior-1"),
            document.getElementById("exterior-2"),
            document.getElementById("exterior-3")
        ],

        interior: [
            document.getElementById("interior-1"),
            document.getElementById("interior-2"),
            document.getElementById("interior-3")
        ]
    };

    /* ========================================
       VALIDACIONES
    ======================================== */

    if (!window.pdfjsLib) {
        console.error("No se pudo cargar PDF.js.");
        return;
    }

    if (Object.values(paneles).flat().some(panel => !panel)) {
        console.error("No se encontraron todos los paneles.");
        return;
    }

    const pdfjsLib = window.pdfjsLib;

    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";


    /* ========================================
       MOSTRAR UNA SECCIÓN DEL PDF
    ======================================== */

    function colocarPanel(panel, imagen, columna) {

        const contenido = panel.querySelector(".contenido-panel");

        if (!contenido) {
            console.error("No se encontró el contenido del panel:", panel.id);
            return;
        }

        // Preparar el contenedor
        contenido.innerHTML = "";

        contenido.style.position = "absolute";
        contenido.style.inset = "0";
        contenido.style.width = "100%";
        contenido.style.height = "100%";
        contenido.style.display = "block";
        contenido.style.overflow = "hidden";
        contenido.style.padding = "0";

        panel.classList.add("pdf-activo");

        // Crear imagen de la página completa
        const img = document.createElement("img");

        img.src = imagen;
        img.alt = `Contenido del panel ${panel.id}`;

        img.style.position = "absolute";
        img.style.top = "0";
        img.style.left = `${columna * -100}%`;
        img.style.width = "300%";
        img.style.height = "100%";
        img.style.maxWidth = "none";
        img.style.objectFit = "fill";
        img.style.display = "block";
        img.style.pointerEvents = "none";

        contenido.appendChild(img);
    }


    /* ========================================
       RENDERIZAR UNA PÁGINA DEL PDF
    ======================================== */

    async function renderizarPagina(pdf, numeroPagina) {

        const pagina = await pdf.getPage(numeroPagina);

        const escala = 4;

        const viewport = pagina.getViewport({
            scale: escala
        });

        const canvas = document.createElement("canvas");

        const contexto = canvas.getContext("2d");

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await pagina.render({
            canvasContext: contexto,
            viewport: viewport
        }).promise;

        return canvas.toDataURL("image/png");
    }


    /* ========================================
       CARGAR Y DISTRIBUIR EL PDF
    ======================================== */

    async function cargarPDF() {

        try {

            console.log("Cargando PDF del tríptico...");

            const documento = await pdfjsLib.getDocument(
                RUTA_PDF
            ).promise;

            if (documento.numPages < 2) {
                throw new Error(
                    "El PDF debe contener al menos dos páginas."
                );
            }

            // Renderizar las dos páginas
            const imagenExterior = await renderizarPagina(
                documento,
                1
            );

            const imagenInterior = await renderizarPagina(
                documento,
                2
            );

            // Distribuir página exterior
            paneles.exterior.forEach((panel, columna) => {

                colocarPanel(
                    panel,
                    imagenExterior,
                    columna
                );

            });

            // Distribuir página interior
            paneles.interior.forEach((panel, columna) => {

                colocarPanel(
                    panel,
                    imagenInterior,
                    columna
                );

            });

            console.log("PDF del tríptico cargado correctamente.");

        } catch (error) {

            console.error(
                "Error al cargar el PDF del tríptico:",
                error
            );

        }

    }


    /* ========================================
       INICIALIZACIÓN
    ======================================== */

    cargarPDF();

})();
