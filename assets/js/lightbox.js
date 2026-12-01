    const images = document.querySelectorAll(".portfolio-item img");
    const lightbox = document.getElementById("image-lightbox");
    const lightboxImage = document.getElementById("lightbox-image");

    images.forEach(function (image) {
        image.addEventListener("click", function () {
            lightboxImage.src = image.src;
            lightboxImage.alt = image.alt;
            lightboxImage.classList.remove("zoomed");
            lightboxImage.style.transformOrigin = "center center";
            lightbox.style.display = "flex";
        });
    });

    lightboxImage.addEventListener("click", function (event) {
        event.stopPropagation();

        if (!lightboxImage.classList.contains("zoomed")) {
            const rect = lightboxImage.getBoundingClientRect();

            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;

            lightboxImage.style.transformOrigin = x + "% " + y + "%";
            lightboxImage.classList.add("zoomed");
        } else {
            lightboxImage.classList.remove("zoomed");

            setTimeout(function () {
                if (!lightboxImage.classList.contains("zoomed")) {
                    lightboxImage.style.transformOrigin = "center center";
                }
            }, 200);
        }
    });

    lightbox.addEventListener("click", function () {
        lightbox.style.display = "none";
        lightboxImage.classList.remove("zoomed");
        lightboxImage.style.transformOrigin = "center center";
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            lightbox.style.display = "none";
            lightboxImage.classList.remove("zoomed");
            lightboxImage.style.transformOrigin = "center center";
        }
    });