const video = document.getElementById("video");
const captureBtn = document.getElementById("capture-btn");
const photosContainer = document.getElementById("photos");
const timerInput = document.getElementById("timer");
const retakeBtn = document.getElementById("retake");
const countdownOverlay = document.getElementById("countdown-overlay");

const editorContainer  = document.getElementById("editor-layout");
const fabricCanvas = new fabric.Canvas("editor-canvas");

const stickerPanel = document.getElementById("sticker-panel");
const addStickerBtn = document.getElementById("add-sticker");
const closeStickerBtn = document.getElementById("Close");
const frameColorInput = document.getElementById("frame-color");

const frames = [
    document.getElementById("frame1"),
    document.getElementById("frame2"),
    document.getElementById("frame3"),
    document.getElementById("frame4"),
];

let currentFrame = 0;
let photoCount = 0;  
let chosenFrameColor = "#000000";
let bgRect;

addStickerBtn.addEventListener("click", () => {
    stickerPanel.style.display = "block";
});

closeStickerBtn.addEventListener("click", () => {
    stickerPanel.style.display = "none";
});

document.querySelectorAll(".sticker-options").forEach(sticker => {
    sticker.addEventListener("click", () => {
        fabric.Image.fromURL(sticker.src, img => {
            img.set({
                left: 200,
                top: 100,
                scaleX: 0.5,
                scaleY: 0.5 
            });
            fabricCanvas.add(img).setActiveObject(img);
            fabricCanvas.renderAll();
        });
        stickerPanel.style.display = "none"; 
    });
});

navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
    video.srcObject = stream;
});

video.style.transform = "scaleX(-1)";

captureBtn.addEventListener("click", () => {
    let countdown = parseInt(timerInput.value) || 0;

    if (countdown > 0) {
        countdownOverlay.style.display = "block";
        countdownOverlay.textContent = countdown;

        let interval = setInterval(() => {
            countdown--;
            if (countdown > 0) {
                countdownOverlay.textContent = countdown;
            } else {
                clearInterval(interval);
                countdownOverlay.style.display = "none";
                takePhoto();
            }
        }, 1000);
    } else {
        takePhoto();
    }    
});


function takePhoto() {
    if (currentFrame < frames.length) {
        captureSingleShot(currentFrame);
        currentFrame++;
        photoCount++;

        if (currentFrame === frames.length) {
            finishStrip();
        }

        if (photoCount === 4) {
            showFrameChooser();
        }
    }
}

function captureSingleShot(index) {
    let ctx = frames[index].getContext("2d");
    ctx.clearRect(0, 0, frames[index].width, frames[index].height);

    ctx.save();
    ctx.translate(frames[index].width, 0);
    ctx.scale(-1, 1);

    ctx.drawImage(video, 0, 0, frames[index].width, frames[index].height);

    ctx.restore();
}

function finishStrip() {
    video.style.display = "none"; 
    captureBtn.style.display = "none"; 
    timerInput.style.display = "none"; 

    editorContainer.style.display = "flex"; 
    retakeBtn.style.display = "inline-block"; 
    document.getElementById("strip-preview").style.display = "none";

    const editorRight = document.getElementById("editor-right");      
    editorRight.classList.add("show");
    

    const frameW = frames[0].width;
    const frameH = frames[0].height;
    const spacing = 20;   
    const padding = 30;   

    const stripWidth = frameW + padding * 2;
    const stripHeight = frames.length * frameH + (frames.length - 1) * spacing + padding * 2;

    fabricCanvas.setWidth(stripWidth);
    fabricCanvas.setHeight(stripHeight);
    fabricCanvas.clear();
    
    bgRect = new fabric.Rect({
        left: 0,
        top: 0,
        width: stripWidth,
        height: stripHeight,
        fill: chosenFrameColor, 
        selectable: false,
        evented: false,
    });
    fabricCanvas.add(bgRect);

    frames.forEach((frame, i) => {
        const imageData = frame.toDataURL("image/png");
        fabric.Image.fromURL(imageData, img => {
            img.set({
                left: padding,
                top: padding + i * (frameH + spacing),
                selectable: false,
                evented: false
            });
            fabricCanvas.add(img);
            img.bringToFront(); 
        });
    });

    bgRect.sendToBack();
    document.querySelector("h1").classList.add("centered");
}


retakeBtn.addEventListener("click", () => {
    editorContainer.style.display = "none";
    retakeBtn.style.display = "none";

    video.style.display = "block";
    captureBtn.style.display = "inline-block";
    timerInput.style.display = "inline-block";

    const stripPreview = document.getElementById("strip-preview");
    stripPreview.style.display = "flex";
    stripPreview.style.flexDirection = "column";
    stripPreview.style.alignItems = "center";

    frames.forEach(f => f.getContext("2d").clearRect(0,0, f.width, f.height));
    currentFrame = 0;
    photoCount = 0;  

    document.getElementById("editor-right").classList.remove("show");
    document.querySelector("h1").classList.remove("centered");
});

function openEditor(imageData) {
    fabricCanvas.clear();

    fabricCanvas.setWidth(width);
    fabricCanvas.setHeight(height);

    fabric.Image.fromURL(imageData, img => {
        img.set({
            left: 0,
            top: 0,
            selectable: false,
            evented: false
        });
        fabricCanvas.add(img);
        img.moveTo(0);
    });
}

document.getElementById("add-text").addEventListener("click", () => {
    const text = new fabric.Textbox("Add your text here", {
        left: 50,
        top: 50,
        fontSize: 20,
        fill: "#B0E0E6",
        backgroundColor: "white"
    });
    fabricCanvas.add(text).setActiveObject(text);
});

document.getElementById("save-photo").addEventListener("click", () => {
    fabricCanvas.discardActiveObject();
    fabricCanvas.renderAll();

    const dataURL = fabricCanvas.toDataURL({
        format: "png",
        quality: 1
    });

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "photobooth_" + Date.now() + ".png";
    link.click();
});


frameColorInput.addEventListener("input", () => {
    chosenFrameColor = frameColorInput.value;
    if (bgRect) {
        bgRect.set("fill", chosenFrameColor);
        fabricCanvas.renderAll();
    }
});


document.querySelectorAll(".color-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        chosenFrameColor = btn.dataset.color;
        frameColorInput.value = chosenFrameColor;
        if (bgRect) {
            bgRect.set("fill", chosenFrameColor);
            fabricCanvas.renderAll();
        }
    });
});

function showFrameChooser(){
    const editorRight = document.getElementById("editor-right");
    editorRight.style.display = "flex";
    setTimeout(()=> {
        editorRight.classList.add("show");
    }, 10);
}
