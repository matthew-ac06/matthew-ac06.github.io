document.addEventListener("DOMContentLoaded", function () {
    const players = document.querySelectorAll("audio, video");
    const canvas = document.getElementById("audio-visualizer");

    if (!canvas || !players.length) return;

    const canvasCtx = canvas.getContext("2d");

    let audioContext;
    let analyser;
    let dataArray;

    const sources = new Map();

    const barCount = 48;
    const barValues = new Array(barCount).fill(0);

    function setupVisualizer(player) {
        if (!audioContext) {
            const AudioContext =
                window.AudioContext || window.webkitAudioContext;

            audioContext = new AudioContext();
            analyser = audioContext.createAnalyser();

            analyser.fftSize = 1024;
            analyser.smoothingTimeConstant = 0.35;

            dataArray = new Uint8Array(analyser.frequencyBinCount);

            analyser.connect(audioContext.destination);
        }

        if (!sources.has(player)) {
            const source = audioContext.createMediaElementSource(player);

            source.connect(analyser);

            sources.set(player, source);
        }
    }

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
        requestAnimationFrame(draw);

        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        const currentPlayer = [...players].find(function (player) {
            return !player.paused && !player.ended;
        });

        canvasCtx.clearRect(0, 0, width, height);

        if (!analyser || !currentPlayer) {
            for (let i = 0; i < barCount; i++) {
                barValues[i] *= 0.85;
            }

            drawBars(width, height);
            return;
        }

        analyser.getByteFrequencyData(dataArray);

        const visualizerColor = getComputedStyle(
            canvas.parentElement
        ).getPropertyValue("--visualizer-color").trim();

        canvasCtx.fillStyle = visualizerColor || "#ffffff";

        const minFrequency = 40;
        const maxFrequency = Math.min(
            audioContext.sampleRate / 2,
            16000
        );

        for (let i = 0; i < barCount; i++) {
            const startFrequency =
                minFrequency *
                Math.pow(maxFrequency / minFrequency, i / barCount);

            const endFrequency =
                minFrequency *
                Math.pow(maxFrequency / minFrequency, (i + 1) / barCount);

            const startBin = Math.floor(
                startFrequency /
                (audioContext.sampleRate / analyser.fftSize)
            );

            const endBin = Math.min(
                dataArray.length - 1,
                Math.ceil(
                    endFrequency /
                    (audioContext.sampleRate / analyser.fftSize)
                )
            );

            let sum = 0;
            let count = 0;

            for (let bin = startBin; bin <= endBin; bin++) {
                sum += dataArray[bin];
                count++;
            }

            const targetValue = count > 0 ? sum / count : 0;

            if (targetValue > barValues[i]) {
                barValues[i] +=
                    (targetValue - barValues[i]) * 0.75;
            } else {
                barValues[i] +=
                    (targetValue - barValues[i]) * 0.2;
            }
        }

        drawBars(width, height);
    }

    function drawBars(width, height) {
        const visualizerColor = getComputedStyle(
            canvas.parentElement
        ).getPropertyValue("--visualizer-color").trim();

        canvasCtx.fillStyle = visualizerColor || "#ffffff";

        const gap = 3;
        const barSlot = width / barCount;
        const barWidth = barSlot - gap;

        for (let i = 0; i < barCount; i++) {
            const barHeight =
                (barValues[i] / 255) * height * 0.9;

            const x = i * barSlot + gap / 2;
            const y = height - barHeight;

            canvasCtx.fillRect(
                x,
                y,
                barWidth,
                barHeight
            );
        }
    }

    players.forEach(function (player) {
        player.addEventListener("play", function () {
            players.forEach(function (otherPlayer) {
                if (otherPlayer !== player) {
                    otherPlayer.pause();
                }
            });

            setupVisualizer(player);

            if (audioContext.state === "suspended") {
                audioContext.resume();
            }
        });
    });

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    if ("ResizeObserver" in window) {
        new ResizeObserver(resizeCanvas).observe(canvas);
    }

    draw();
});