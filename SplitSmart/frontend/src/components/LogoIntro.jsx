
import React, { useEffect, useState } from "react";

function extractLiquidLogo(video) {
  const width = video.videoWidth;
  const height = video.videoHeight;

  if (!width || !height) return null;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) return null;

    // Capture the exact final video frame.
    ctx.drawImage(video, 0, 0, width, height);

    const frame = ctx.getImageData(0, 0, width, height);
    const pixels = frame.data;

    // Estimate the background colour from the four corners.
    const corners = [
      [0, 0],
      [width - 1, 0],
      [0, height - 1],
      [width - 1, height - 1],
    ];

    let bgR = 0;
    let bgG = 0;
    let bgB = 0;

    corners.forEach(([x, y]) => {
      const i = (y * width + x) * 4;
      bgR += pixels[i];
      bgG += pixels[i + 1];
      bgB += pixels[i + 2];
    });

    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;

    // Find the visible logo boundary.
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;

        const distance = Math.sqrt(
          (pixels[i] - bgR) ** 2 +
          (pixels[i + 1] - bgG) ** 2 +
          (pixels[i + 2] - bgB) ** 2
        );

        if (distance > 48) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }

    if (maxX <= minX || maxY <= minY) return null;

    // Remove the estimated grey background.
    for (let i = 0; i < pixels.length; i += 4) {
      const distance = Math.sqrt(
        (pixels[i] - bgR) ** 2 +
        (pixels[i + 1] - bgG) ** 2 +
        (pixels[i + 2] - bgB) ** 2
      );

      if (distance <= 28) {
        pixels[i + 3] = 0;
      } else if (distance < 75) {
        pixels[i + 3] = Math.round(
          ((distance - 28) / 47) * 255
        );
      }
    }

    ctx.putImageData(frame, 0, 0);

    // Crop around the logo with some breathing space.
    const padding = Math.round(
      Math.max(maxX - minX, maxY - minY) * 0.12
    );

    const cropX = Math.max(0, minX - padding);
    const cropY = Math.max(0, minY - padding);
    const cropRight = Math.min(width, maxX + padding);
    const cropBottom = Math.min(height, maxY + padding);

    const cropWidth = cropRight - cropX;
    const cropHeight = cropBottom - cropY;

    const output = document.createElement("canvas");
    output.width = cropWidth;
    output.height = cropHeight;

    const outputCtx = output.getContext("2d");
    if (!outputCtx) return null;

    outputCtx.drawImage(
      canvas,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    return output.toDataURL("image/png");
  } catch (error) {
    console.error("Liquid logo extraction failed:", error);
    return null;
  }
}

function LogoIntro({ onComplete }) {
  const [phase, setPhase] = useState("playing");
  const [liquidLogo, setLiquidLogo] = useState(null);
  const [target, setTarget] = useState(null);

  // Keep the original navbar icon hidden until the animation finishes.
  useEffect(() => {
    const navbarIcon = document.querySelector(
      ".home-navbar .home-logo-icon"
    );

    navbarIcon?.classList.add("logo-intro-hidden");

    return () => {
      navbarIcon?.classList.remove("logo-intro-hidden");
    };
  }, []);

  // Capture the video logo and begin the transformation.
  const handleVideoEnd = (event) => {
    const extractedLogo = extractLiquidLogo(
      event.currentTarget
    );

    if (!extractedLogo) {
      onComplete?.();
      return;
    }

    setLiquidLogo(extractedLogo);
    setPhase("reveal");
  };

  // Phase 1: logo remains after video background disappears.
  // Phase 2: white icon background forms behind that logo.
  useEffect(() => {
    if (phase !== "reveal" && phase !== "form") return;

    const timer = setTimeout(() => {
      if (phase === "reveal") {
        setPhase("form");
        return;
      }

      const navbarIcon = document.querySelector(
        ".home-navbar .home-logo-icon"
      );

      if (!navbarIcon) {
        onComplete?.();
        return;
      }

      const rect = navbarIcon.getBoundingClientRect();

      setTarget({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPhase("moving");
        });
      });
    }, phase === "reveal" ? 650 : 400);

    return () => clearTimeout(timer);
  }, [phase, onComplete]);

  const handleLogoTransitionEnd = (event) => {
    if (
      event.target === event.currentTarget &&
      event.propertyName === "width" &&
      phase === "moving"
    ) {
      onComplete?.();
    }
  };

  return (
    <div className={`logo-intro-overlay logo-intro-${phase}`}>
      <video
        className={`logo-intro-video ${
          phase !== "playing" ? "logo-intro-video-hide" : ""
        }`}
        src="/liquid-glass-intro.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={handleVideoEnd}
        onError={() => onComplete?.()}
      />

      {liquidLogo && (
        <div
          className={`logo-intro-icon ${
            phase === "moving"
              ? "logo-intro-icon-moving"
              : ""
          }`}
          onTransitionEnd={handleLogoTransitionEnd}
          style={
            phase === "moving" && target
              ? {
                  left: `${target.left}px`,
                  top: `${target.top}px`,
                  width: `${target.width}px`,
                  height: `${target.height}px`,
                }
              : {}
          }
        >
          <img
            src={liquidLogo}
            alt="SplitSmart"
            className="logo-intro-icon-image"
          />
        </div>
      )}
    </div>
  );
}

export default LogoIntro;
