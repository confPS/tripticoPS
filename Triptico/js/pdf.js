/* ========================================
   CARGA DEL PDF DEL TRÍPTICO
   Renderizado mediante PDF.js con recorte por panel
======================================== */

(() => {

    const RUTA_PDF = "documento/triptico.pdf";

    // Proporciones exactas de corte horizontal (0.0 a 1.0)
    // para evitar que la línea de pliegue corte la portada o el texto.
    const CORTES = {
        exterior: [
            [0.0, 0.355],   // exterior-1: Contraportada
            [0.355, 0.628], // exterior-2: Solapa exterior
            [0.628, 1.0]    // exterior-3: Portada
        ],
        interior: [
            [0.0, 0.358],   // interior-1: Panel 1
            [0.358, 0.642], // interior-2: Panel 2
            [0.642, 1.0]    // interior-3: Panel 3
        ]
    };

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

    function recortarPanel(canvasOrigen, inicio, fin) {
        const sx = Math.round(canvasOrigen.width * inicio);
        const ex = Math.round(canvasOrigen.width * fin);
        const sw = Math.max(1, ex - sx);
        const sh = canvasOrigen.height;

        const canvasPanel = document.createElement("canvas");
        canvasPanel.width = sw;
        canvasPanel.height = sh;

        const ctx = canvasPanel.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, sw, sh);
        ctx.drawImage(canvasOrigen, sx, 0, sw, sh, 0, 0, sw, sh);

        return canvasPanel.toDataURL("image/png");
    }

    function colocarPanel(panel, dataUrl) {
        const contenido = panel.querySelector(".contenido-panel");
        if (!contenido) return;

        contenido.innerHTML = "";
        panel.classList.add("pdf-activo");

        const img = document.createElement("img");
        img.src = dataUrl;
        img.alt = `Contenido del panel ${panel.id}`;
        contenido.appendChild(img);
    }

    async function renderizarPagina(pdf, numeroPagina) {
        const pagina = await pdf.getPage(numeroPagina);
        // Escala adaptada para buena nitidez en móvil y escritorio sin saturar memoria
        const escala = Math.min(4, Math.max(2.5, window.devicePixelRatio || 2));
        const viewport = pagina.getViewport({ scale: escala });

        const canvas = document.createElement("canvas");
        const contexto = canvas.getContext("2d");

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await pagina.render({
            canvasContext: contexto,
            viewport: viewport
        }).promise;

        return canvas;
    }

    async function cargarPDF() {
        try {
            const documento = await pdfjsLib.getDocument(RUTA_PDF).promise;

            if (documento.numPages < 2) {
                throw new Error("El PDF debe contener al menos dos páginas.");
            }

            const [canvasExterior, canvasInterior] = await Promise.all([
                renderizarPagina(documento, 1),
                renderizarPagina(documento, 2)
            ]);

            paneles.exterior.forEach((panel, i) => {
                const [inicio, fin] = CORTES.exterior[i];
                const dataUrl = recortarPanel(canvasExterior, inicio, fin);
                colocarPanel(panel, dataUrl);
            });

            paneles.interior.forEach((panel, i) => {
                const [inicio, fin] = CORTES.interior[i];
                const dataUrl = recortarPanel(canvasInterior, inicio, fin);
                colocarPanel(panel, dataUrl);
            });
        } catch (error) {
            console.error("Error al cargar el PDF del tríptico:", error);
        }
    }

    cargarPDF();

})();
