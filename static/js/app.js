(() => {
  let chartInitialized = false;
  const initChart = () => {
    if (chartInitialized) {
      return;
    }
    const chartEl = document.getElementById("statusChart");
    const dataEl = document.getElementById("chart-data");
    if (!chartEl || !dataEl || !window.Chart) {
      return;
    }
    let payload = null;
    try {
      payload = JSON.parse(dataEl.textContent);
    } catch (err) {
      return;
    }
    new window.Chart(chartEl, {
      type: "doughnut",
      data: {
        labels: payload.labels,
        datasets: [
          {
            data: payload.data,
            backgroundColor: ["#4fad78", "#f2c94c", "#4d8aff"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        cutout: "70%",
        plugins: {
          legend: {
            position: "bottom",
          },
        },
      },
    });
    chartInitialized = true;
  };

  const initCamera = () => {
    const startBtn = document.getElementById("startCamera");
    const captureBtn = document.getElementById("capturePhoto");
    const stopBtn = document.getElementById("stopCamera");
    const video = document.getElementById("cameraFeed");
    const canvas = document.getElementById("cameraCanvas");
    const stage = document.getElementById("cameraStage");
    const input = document.getElementById("id_cover");
    const preview = document.getElementById("coverPreview");
    const help = document.getElementById("cameraHelp");
    const fallback = document.getElementById("cameraFallback");

    if (!startBtn || !captureBtn || !stopBtn || !video || !canvas || !stage || !input) {
      return;
    }

    let stream = null;

    const showFallback = () => {
      if (help) {
        help.classList.add("d-none");
      }
      if (fallback) {
        fallback.classList.remove("d-none");
      }
    };

    const stopStream = () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
      }
      stage.classList.add("d-none");
      captureBtn.classList.add("d-none");
      stopBtn.classList.add("d-none");
      startBtn.classList.remove("d-none");
    };

    startBtn.addEventListener("click", async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showFallback();
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        video.srcObject = stream;
        stage.classList.remove("d-none");
        captureBtn.classList.remove("d-none");
        stopBtn.classList.remove("d-none");
        startBtn.classList.add("d-none");
      } catch (err) {
        showFallback();
      }
    });

    captureBtn.addEventListener("click", () => {
      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, width, height);
      canvas.toBlob((blob) => {
        if (!blob) {
          return;
        }
        const file = new File([blob], "cover.jpg", { type: "image/jpeg" });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        input.files = dataTransfer.files;
        if (preview) {
          preview.src = URL.createObjectURL(blob);
          preview.classList.remove("d-none");
          const placeholder = preview.parentElement.querySelector(".cover-placeholder");
          if (placeholder) {
            placeholder.classList.add("d-none");
          }
        }
        stopStream();
      }, "image/jpeg", 0.9);
    });

    stopBtn.addEventListener("click", stopStream);

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file && preview) {
        preview.src = URL.createObjectURL(file);
        preview.classList.remove("d-none");
        const placeholder = preview.parentElement.querySelector(".cover-placeholder");
        if (placeholder) {
          placeholder.classList.add("d-none");
        }
      }
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    initChart();
    initCamera();
  });

  window.addEventListener("load", () => {
    if (!window.Chart) {
      return;
    }
    initChart();
  });
})();
