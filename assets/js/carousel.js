document.querySelectorAll(".portfolio-carousel").forEach((carousel) => {

    const track = carousel.querySelector(".carousel-track");
    const slides = Array.from(track.children);
    const prev = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");
    const dotsContainer = carousel.querySelector(".carousel-dots");
    const moreLink = carousel.parentElement.querySelector("#carousel-more-link");


    const categoryData = document.getElementById("carousel-category-data");

    const categories = {
        music: {text: "more music", url: categoryData.dataset.musicUrl, icon: categoryData.dataset.musicIcon},
        games: {text: "more games", url: categoryData.dataset.gamesUrl, icon: categoryData.dataset.gamesIcon},
        art: {text: "more art", url: categoryData.dataset.artUrl, icon: categoryData.dataset.artIcon}
    };


    let currentIndex = 0;
    let autoplayEnabled = true;

    const autoplay = setInterval(() => {

        if (!autoplayEnabled) return;

        goToSlide(currentIndex + 1);

    }, 4000);

    function stopAutoplay() {
        autoplayEnabled = false;
        clearInterval(autoplay);
    }

    carousel.addEventListener("click", stopAutoplay);
    carousel.addEventListener("touchstart", stopAutoplay, { passive: true });
    carousel.addEventListener("keydown", stopAutoplay);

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

        slides.forEach((slide) => {

            const video = slide.querySelector("video");
            const iframe = slide.querySelector("iframe");

            if (video) {
                video.pause();

                const startTime = parseFloat(video.dataset.startTime) || 0;

                video.currentTime = startTime;
            }

            if (iframe) {
                iframe.src = iframe.src;
            }

        });

        currentIndex = (index + slides.length) % slides.length;

        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        const category = slides[currentIndex].dataset.category;
        const categoryInfo = categories[category];

        if (categoryInfo) {
            moreLink.href = categoryInfo.url;

            document.getElementById("carousel-more-text").textContent = categoryInfo.text;

            document.getElementById("carousel-more-icon").setAttribute("src", categoryInfo.icon);
        }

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

    slides.forEach((slide) => {

        const video = slide.querySelector("video");

        if (video) {
            video.addEventListener("play", stopAutoplay);
        }

    });

    goToSlide(0);

});