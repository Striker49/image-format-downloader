chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "download_png",
        title: "Download as PNG",
        contexts: ["image"]
    });

    chrome.contextMenus.create({
        id: "download_jpeg",
        title: "Download as JPEG",
        contexts: ["image"]
    });

});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "download_png") {
        convertImage(info.srcUrl, "png");
    } else if (info.menuItemId === "download_jpeg") {
        convertImage(info.srcUrl, "jpeg");
    }
});

async function convertImage(url, format) {
    const response = await fetch(url, {mode: "cors"});
    const blob = await response.blob();
    console.log("Pasring filename...");

    let filename = parseFilename(url);

    filename = filename.split('/')[0].split('?')[0];

    filename = filename.replace(/\.[^.]+$/,'');

    if (!filename.includes('.'))
        filename = "image"

    console.log("filename: ", filename);
    
    const img = createImageBitmap(blob);
    
    img.then(bitmap => {
        console.log(url);
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const ctx = canvas.getContext("2d");
        
        ctx.drawImage(bitmap, 0, 0);

        canvas.convertToBlob({type: `image/${format}`}).then(async (convertedBlob) => {
            const dataURL = await blobToDataURL(convertedBlob);
            
            chrome.downloads.download({
                url: dataURL,
                filename: `${filename}.${format}`
            });
        });
    });
}

function blobToDataURL(blob) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
});
}

function parseFilename(url) {
    const filename = url.substring(url.lastIndexOf("/") + 1, url.lastIndexOf("."));

    if (!filename)
        filename = "image";

    return filename;
}
