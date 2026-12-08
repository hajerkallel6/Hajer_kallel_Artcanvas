const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const tool = document.getElementById("tool");
const color = document.getElementById("color");
const brushSize = document.getElementById("brushSize");
const sizeValue = document.getElementById("sizeValue");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");
const textBtn = document.getElementById("textBtn");
const backgroundColor = document.getElementById("backgroundColor");
const applyBackground = document.getElementById("applyBackground");
const whiteBackground = document.getElementById("whiteBackground");
const imageInput = document.getElementById("imageInput");
const imageEditor = document.getElementById("imageEditor");
const confirmImageBtn = document.getElementById("confirmImage");
const cancelImageBtn = document.getElementById("cancelImage");
const zoomIn = document.getElementById("zoomIn");
const zoomOut = document.getElementById("zoomOut");
const resetZoom = document.getElementById("resetZoom");
const zoomValue = document.getElementById("zoomValue");
const galleryBtn = document.getElementById("galleryBtn");
const gallery = document.getElementById("gallery");
const gallerySection = document.getElementById("gallerySection");
let drawing = false;

let startX = 0;
let startY = 0;
let lastX = 0;
let lastY = 0;

let zoom = 1;

let currentBackground = "#ffffff";

let history = [];
let redoHistory = [];

let startImage = null;

let importedImage = null;
let imageURL = null;

let imageState = {
    x: 100,
    y: 100,
    width: 400,
    height: 300,
    rotation: 0
};

let imageAction = null;
let activeHandle = "";
let pointerStart = {};
let imageStart = {};
let startAngle = 0;
canvas.style.backgroundColor = currentBackground;
backgroundColor.value = currentBackground;

imageEditor.style.width = canvas.width + "px";
imageEditor.style.height = canvas.height + "px";

saveHistory();
displayGallery();
updateZoom();

function saveHistory() {

    history.push(
        ctx.getImageData(
            0, 0,
            canvas.width,
            canvas.height
        )
    );

    if (history.length > 20) {
        history.shift();
    }

    redoHistory = [];

}


function undo() {

    if (history.length <= 1) return;

    redoHistory.push(history.pop());

    ctx.putImageData(
        history[history.length - 1],
        0, 0
    );

}


function redo() {

    if (redoHistory.length === 0) return;

    const state = redoHistory.pop();

    history.push(state);

    ctx.putImageData(state, 0, 0);

}

undoBtn.addEventListener("click", undo);
redoBtn.addEventListener("click", redo);

function getPosition(event) {

    const rect = canvas.getBoundingClientRect();

    return {

        x: (event.clientX - rect.left) *
           (canvas.width / rect.width),

        y: (event.clientY - rect.top) *
           (canvas.height / rect.height)

    };

}

function applySettings() {

    ctx.strokeStyle = color.value;
    ctx.fillStyle = color.value;

    ctx.lineWidth = Number(brushSize.value);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.globalCompositeOperation = "source-over";

}

function drawShape(type, x1, y1, x2, y2) {

    ctx.beginPath();

    if (type === "line") {

        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

    }

    else if (type === "rectangle") {

        ctx.strokeRect(
            x1, y1,
            x2 - x1,
            y2 - y1
        );

    }

    else if (type === "circle") {

        const radius = Math.sqrt(
            (x2 - x1) ** 2 +
            (y2 - y1) ** 2
        );

        ctx.arc(
            x1, y1,
            radius,
            0,
            Math.PI * 2
        );

        ctx.stroke();

    }

    else if (type === "triangle") {

        ctx.moveTo(x1, y2);

        ctx.lineTo(
            (x1 + x2) / 2,
            y1
        );

        ctx.lineTo(x2, y2);

        ctx.closePath();
        ctx.stroke();

    }

}


canvas.addEventListener("pointerdown", function(event) {

    if (importedImage) return;

    event.preventDefault();

    const position = getPosition(event);

    startX = position.x;
    startY = position.y;

    lastX = startX;
    lastY = startY;

    drawing = true;

    canvas.setPointerCapture(event.pointerId);

    applySettings();

    startImage = ctx.getImageData(
        0, 0,
        canvas.width,
        canvas.height
    );

    if (
        tool.value === "brush" ||
        tool.value === "eraser"
    ) {

        ctx.globalCompositeOperation =
            tool.value === "eraser"
                ? "destination-out"
                : "source-over";

        ctx.beginPath();
        ctx.moveTo(startX, startY);

        ctx.lineTo(startX + 0.1, startY + 0.1);
        ctx.stroke();

    }

});

canvas.addEventListener("pointermove", function(event) {

    if (!drawing) return;

    const position = getPosition(event);

    const x = position.x;
    const y = position.y;

    applySettings();

    if (
        tool.value === "brush" ||
        tool.value === "eraser"
    ) {

        ctx.globalCompositeOperation =
            tool.value === "eraser"
                ? "destination-out"
                : "source-over";

        ctx.beginPath();

        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);

        ctx.stroke();

        lastX = x;
        lastY = y;

    }

    else {

        ctx.putImageData(startImage, 0, 0);

        applySettings();

        drawShape(
            tool.value,
            startX, startY,
            x, y
        );

    }

});

function stopDrawing() {

    if (!drawing) return;

    drawing = false;

    ctx.globalCompositeOperation = "source-over";

    saveHistory();

    startImage = null;

}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

document.querySelectorAll("#palette button")
.forEach(function(button) {

    button.addEventListener("click", function() {

        color.value = this.dataset.color;

    });

});

brushSize.addEventListener("input", function() {

    sizeValue.textContent = this.value + " px";

});

textBtn.addEventListener("click", function() {

    const text = prompt("Entrez votre texte :");

    if (!text || !text.trim()) return;

    const sizeInput = prompt("Taille du texte :", "30");

    if (sizeInput === null) return;

    const size = Number(sizeInput);

    if (
        !Number.isFinite(size) ||
        size < 1 ||
        size > 200
    ) {

        alert("Choisissez une taille entre 1 et 200.");

        return;

    }

    const xInput = prompt("Position horizontale (0 à 1000) :", "100");

    if (xInput === null) return;

    const yInput = prompt("Position verticale (0 à 650) :", "100");

    if (yInput === null) return;

    const x = Number(xInput);
    const y = Number(yInput);

    if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        x < 0 || x > canvas.width ||
        y < 0 || y > canvas.height
    ) {

        alert("Position invalide.");

        return;

    }

    ctx.save();

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = color.value;
    ctx.font = `bold ${size}px Arial`;

    ctx.fillText(text, x, y);

    ctx.restore();

    saveHistory();

});

function setBackground(newColor) {

    currentBackground = newColor;

    canvas.style.backgroundColor = currentBackground;

    backgroundColor.value = currentBackground;

}


applyBackground.addEventListener("click", function() {

    setBackground(backgroundColor.value);

});


whiteBackground.addEventListener("click", function() {

    setBackground("#ffffff");

});

function updateImageSelection() {

    const selection =
        imageEditor.querySelector(".image-selection");

    if (!selection) return;

    selection.style.left =
        (imageState.x * zoom) + "px";

    selection.style.top =
        (imageState.y * zoom) + "px";

    selection.style.width =
        (imageState.width * zoom) + "px";

    selection.style.height =
        (imageState.height * zoom) + "px";

    selection.style.transform =
        `rotate(${imageState.rotation}deg)`;

}


function renderImageEditor() {

    imageEditor.innerHTML = "";

    imageEditor.style.width =
        (canvas.width * zoom) + "px";

    imageEditor.style.height =
        (canvas.height * zoom) + "px";

    if (!importedImage) return;

    const selection = document.createElement("div");

    selection.className = "image-selection";

    const img = document.createElement("img");

    img.src = importedImage.src;

    selection.appendChild(img);

    ["tl", "tr", "bl", "br"].forEach(function(position) {

        const handle = document.createElement("div");

        handle.className =
            "image-handle handle-" + position;

        handle.dataset.action = "resize";

        handle.dataset.handle = position;

        selection.appendChild(handle);

    });

    const rotateHandle = document.createElement("div");

    rotateHandle.className = "rotate-handle";

    rotateHandle.textContent = "↻";

    rotateHandle.dataset.action = "rotate";

    selection.appendChild(rotateHandle);

    imageEditor.appendChild(selection);

    updateImageSelection();

    selection.addEventListener("pointerdown", function(event) {

        event.preventDefault();
        event.stopPropagation();

        imageAction =
            event.target.dataset.action || "move";

        activeHandle =
            event.target.dataset.handle || "";

        pointerStart = {
            x: event.clientX,
            y: event.clientY
        };

        imageStart = {...imageState};

        const rect = selection.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        startAngle = Math.atan2(
            event.clientY - centerY,
            event.clientX - centerX
        ) * 180 / Math.PI;

        selection.setPointerCapture(event.pointerId);

    });

    selection.addEventListener("pointermove", function(event) {

        if (!imageAction) return;

        event.preventDefault();

        const dx =
            (event.clientX - pointerStart.x) / zoom;

        const dy =
            (event.clientY - pointerStart.y) / zoom;

        if (imageAction === "move") {

            imageState.x = Math.max(
                0,
                Math.min(
                    canvas.width - imageStart.width,
                    imageStart.x + dx
                )
            );

            imageState.y = Math.max(
                0,
                Math.min(
                    canvas.height - imageStart.height,
                    imageStart.y + dy
                )
            );

        }

        else if (imageAction === "resize") {

            const left = activeHandle.includes("l");
            const top = activeHandle.includes("t");

            const direction = left ? -1 : 1;

            let newWidth =
                imageStart.width + direction * dx;

            newWidth = Math.max(30, newWidth);

            const ratio =
                imageStart.height / imageStart.width;

            let newHeight = newWidth * ratio;

            const maxWidth = left
                ? imageStart.x + imageStart.width
                : canvas.width - imageStart.x;

            const maxHeight = top
                ? imageStart.y + imageStart.height
                : canvas.height - imageStart.y;

            const scale = Math.min(
                1,
                maxWidth / newWidth,
                maxHeight / newHeight
            );

            newWidth *= scale;
            newHeight *= scale;

            imageState.width = newWidth;
            imageState.height = newHeight;

            imageState.x = left
                ? imageStart.x + imageStart.width - newWidth
                : imageStart.x;

            imageState.y = top
                ? imageStart.y + imageStart.height - newHeight
                : imageStart.y;

        }

        else if (imageAction === "rotate") {

            const rect = selection.getBoundingClientRect();

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const currentAngle = Math.atan2(
                event.clientY - centerY,
                event.clientX - centerX
            ) * 180 / Math.PI;

            imageState.rotation =
                imageStart.rotation +
                currentAngle - startAngle;

        }

        updateImageSelection();

    });

    function endImageAction(event) {

        if (!imageAction) return;

        imageAction = null;
        activeHandle = "";

        try {
            if (selection.hasPointerCapture(event.pointerId)) {
                selection.releasePointerCapture(event.pointerId);
            }
        } catch (error) {
            // Pointer may already be released.
        }

    }

    selection.addEventListener("pointerup", endImageAction);

    selection.addEventListener("pointercancel", endImageAction);

}

imageInput.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("Veuillez choisir une image valide.");

        imageInput.value = "";

        return;

    }

    if (importedImage) {

        alert("Validez ou annulez l'image précédente.");

        imageInput.value = "";

        return;

    }

    const image = new Image();

    const newURL = URL.createObjectURL(file);

    image.onload = function() {

        importedImage = image;

        imageURL = newURL;

        const scale = Math.min(
            450 / image.width,
            350 / image.height,
            1
        );

        const width = image.width * scale;
        const height = image.height * scale;

        imageState = {

            x: (canvas.width - width) / 2,

            y: (canvas.height - height) / 2,

            width: width,

            height: height,

            rotation: 0

        };

        renderImageEditor();

        imageInput.value = "";

    };

    image.onerror = function() {

        alert("Impossible de charger cette image.");

        URL.revokeObjectURL(newURL);

        imageInput.value = "";

    };

    image.src = newURL;

});

confirmImageBtn.addEventListener("click", function() {

    if (!importedImage) {

        alert("Veuillez importer une image d'abord.");

        return;

    }

    ctx.save();

    ctx.globalCompositeOperation = "source-over";

    ctx.translate(
        imageState.x + imageState.width / 2,
        imageState.y + imageState.height / 2
    );

    ctx.rotate(
        imageState.rotation * Math.PI / 180
    );

    ctx.drawImage(
        importedImage,
        -imageState.width / 2,
        -imageState.height / 2,
        imageState.width,
        imageState.height
    );

    ctx.restore();

    importedImage = null;

    imageEditor.innerHTML = "";

    if (imageURL) {
        URL.revokeObjectURL(imageURL);
        imageURL = null;
    }

    saveHistory();

    alert("Image ajoutée au dessin ! ❤️");

});

cancelImageBtn.addEventListener("click", function() {

    importedImage = null;

    imageEditor.innerHTML = "";

    imageAction = null;

    if (imageURL) {
        URL.revokeObjectURL(imageURL);
        imageURL = null;
    }

});

function updateZoom() {

    zoom = Math.min(
        2,
        Math.max(0.5, zoom)
    );

    canvas.style.width =
        (canvas.width * zoom) + "px";

    canvas.style.height =
        (canvas.height * zoom) + "px";

    zoomValue.textContent =
        Math.round(zoom * 100) + "%";

    if (importedImage) {
        updateImageSelection();
    }

    imageEditor.style.width =
        (canvas.width * zoom) + "px";

    imageEditor.style.height =
        (canvas.height * zoom) + "px";

}


zoomIn.addEventListener("click", function() {

    zoom = Math.min(2, zoom + 0.1);

    updateZoom();

});


zoomOut.addEventListener("click", function() {

    zoom = Math.max(0.5, zoom - 0.1);

    updateZoom();

});


resetZoom.addEventListener("click", function() {

    zoom = 1;

    updateZoom();

});



function createFinalImage() {

    const exportCanvas = document.createElement("canvas");

    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;

    const exportCtx = exportCanvas.getContext("2d");

    exportCtx.fillStyle = currentBackground;

    exportCtx.fillRect(
        0, 0,
        canvas.width,
        canvas.height
    );

    exportCtx.drawImage(canvas, 0, 0);

    return exportCanvas;

}

saveBtn.addEventListener("click", function() {

    if (importedImage) {

        alert("Validez ou annulez l'image avant de télécharger.");

        return;

    }

    const finalCanvas = createFinalImage();

    const link = document.createElement("a");

    link.download = "ArtCanvas-Dessin.png";

    link.href = finalCanvas.toDataURL("image/png");

    link.click();

});

clearBtn.addEventListener("click", function() {

    if (!confirm("Voulez-vous vraiment effacer le dessin ?")) {
        return;
    }

    if (importedImage) {

        importedImage = null;

        imageEditor.innerHTML = "";

        if (imageURL) {
            URL.revokeObjectURL(imageURL);
            imageURL = null;
        }

    }

    ctx.clearRect(
        0, 0,
        canvas.width,
        canvas.height
    );

    saveHistory();

});


function getGallery() {

    try {

        return JSON.parse(
            localStorage.getItem("artCanvasGallery") || "[]"
        );

    } catch (error) {

        return [];

    }

}

galleryBtn.addEventListener("click", function() {

    if (importedImage) {

        alert("Validez ou annulez l'image avant de sauvegarder.");

        return;

    }

    const drawings = getGallery();

    const finalCanvas = createFinalImage();

    const drawingData = {

        id: Date.now(),

        name: "Dessin " + (drawings.length + 1),

        image: canvas.toDataURL("image/png"),

        background: currentBackground

    };

    try {

        drawings.push(drawingData);

        localStorage.setItem(
            "artCanvasGallery",
            JSON.stringify(drawings)
        );

        displayGallery();

        gallerySection.scrollIntoView({
            behavior: "smooth"
        });

        alert("Dessin ajouté à la galerie ! ❤️");

    } catch (error) {

        alert(
            "Espace de stockage insuffisant. " +
            "Supprimez quelques dessins de la galerie."
        );

    }

});

function displayGallery() {

    const drawings = getGallery();

    gallery.innerHTML = "";

    if (drawings.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-gallery";

        empty.textContent =
            "Aucun dessin enregistré pour le moment.";

        gallery.appendChild(empty);

        return;

    }

    drawings.forEach(function(drawing) {

        const item = document.createElement("div");

        item.className = "gallery-item";

        const image = document.createElement("img");

        image.src = drawing.image;

        image.alt = drawing.name;

        const title = document.createElement("p");

        title.textContent = drawing.name;

        // OPEN DRAWING

        const openButton = document.createElement("button");

        openButton.textContent = "Ouvrir";

        openButton.addEventListener("click", function() {

            if (importedImage) {

                alert("Validez ou annulez l'image en cours.");

                return;

            }

            const picture = new Image();

            picture.onload = function() {

                ctx.clearRect(
                    0, 0,
                    canvas.width,
                    canvas.height
                );

                ctx.drawImage(
                    picture,
                    0, 0,
                    canvas.width,
                    canvas.height
                );

                setBackground(
                    drawing.background || "#ffffff"
                );

                saveHistory();

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            };

            picture.src = drawing.image;

        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Supprimer";

        deleteButton.addEventListener("click", function() {

            if (!confirm("Supprimer ce dessin ?")) return;

            const updated = getGallery().filter(
                function(d) {
                    return d.id !== drawing.id;
                }
            );

            localStorage.setItem(
                "artCanvasGallery",
                JSON.stringify(updated)
            );

            displayGallery();

        });


        item.appendChild(image);
        item.appendChild(title);
        item.appendChild(openButton);
        item.appendChild(deleteButton);

        gallery.appendChild(item);

    });

}

document.addEventListener("keydown", function(event) {

    const tag = event.target.tagName;

    if (
        tag === "INPUT" ||
        tag === "SELECT" ||
        tag === "TEXTAREA"
    ) return;

    if (event.ctrlKey && event.key.toLowerCase() === "z") {

        event.preventDefault();

        undo();

    }

    if (event.ctrlKey && event.key.toLowerCase() === "y") {

        event.preventDefault();

        redo();

    }

});
