document.querySelectorAll(".portfolio-carousel").forEach((carousel) => {

    const track = carousel.querySelector(".carousel-track");
    const slides = Array.from(track.children);
    const prev = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");
    const dotsContainer = carousel.querySelector(".carousel-dots");

    let currentIndex = 0;

    // Generate navigation dots
    slides.forEach((slide, index) => {

        const dot = document.createElement("button");

        dot.type = "button";
        dot.classList.add("carousel-dot");
        dot.setAttribute("aria-label", `Go to slide ${index + 1}`);

        dot.addEventListener("click", () => {
            goToSlide(index);
        });

        dotsContainer.appendChild(dot);

    });

    const dots = Array.from(dotsContainer.children);

    function goToSlide(index) {

        // Stop videos and reset them to their designated start times
        slides.forEach((slide) => {

            const video = slide.querySelector("video");
            const iframe = slide.querySelector("iframe");

            if (video) {
                video.pause();

                const startTime = parseFloat(video.dataset.startTime) || 0;

                video.currentTime = startTime;
            }

            // Stop YouTube embeds
            if (iframe) {
                iframe.src = iframe.src;
            }

        });

        currentIndex = (index + slides.length) % slides.length;

        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        // Update active dots
        dots.forEach((dot, i) => {

            dot.classList.toggle("active", i === currentIndex);

            dot.setAttribute(
                "aria-current",
                i === currentIndex ? "true" : "false"
            );

        });

    }

    prev.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
    });

    next.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
    });

    goToSlide(0);

});