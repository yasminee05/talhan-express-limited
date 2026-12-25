"use client";

import { useEffect, useRef, useState } from "react";

export default function ProfilePhoto({ name }: { name: string }) {
  const [photo, setPhoto] = useState("");
  const [version, setVersion] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join("");

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    fetch("/api/driver/avatar", { cache: "no-store" })
      .then(async (response) => {
        if (!active) return;

        if (!response.ok) {
          setPhoto("");
          return;
        }

        const blob = await response.blob();

        if (active) {
          objectUrl = URL.createObjectURL(blob);
          setPhoto(objectUrl);
        }
      })
      .catch(() => {
        if (active) setPhoto("");
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [version]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  async function uploadPhoto(file: Blob) {
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Your picture must be smaller than 5 MB.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/driver/avatar", {
        method: "POST",
        headers: {
          "Content-Type": file.type || "image/jpeg",
        },
        body: file,
      });

      const data = await response.json();

      setMessage(data.message);

      if (response.ok) {
        setVersion(value => value + 1);
      }
    } catch {
      setMessage("Unable to upload your picture.");
    } finally {
      setBusy(false);
    }
  }

  async function startCamera() {
    setMessage("");
    setBusy(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraOn(true);

    } catch {
      setMessage("Camera unavailable. Please allow camera access or upload a photo.");
    } finally {
      setBusy(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);
  }

  function takePhoto() {
    const video = videoRef.current;

    if (!video || !video.videoWidth) {
      setMessage("Please wait for the camera to load.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;

    const context = canvas.getContext("2d");
    if (!context) return;

    const size = Math.min(
      video.videoWidth,
      video.videoHeight
    );

    context.drawImage(
      video,
      (video.videoWidth - size) / 2,
      (video.videoHeight - size) / 2,
      size,
      size,
      0,
      0,
      512,
      512
    );

    canvas.toBlob((blob) => {
      if (blob) {
        stopCamera();
        uploadPhoto(blob);
      }
    }, "image/jpeg", 0.9);
  }

  async function removePhoto() {
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/driver/avatar", {
        method: "DELETE",
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setPhoto("");
        setVersion(value => value + 1);
      }
    } catch {
      setMessage("Unable to remove your picture.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">

      <div className="w-28 h-28 rounded-full border-2 border-red-700 bg-neutral-800 overflow-hidden flex items-center justify-center">

        {photo ? (
          <img
            src={photo}
            alt={`${name}'s profile picture`}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-3xl font-bold text-neutral-400">
            {initials}
          </span>
        )}

      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadPhoto(file);
          e.target.value = "";
        }}
      />

      <div className="flex flex-wrap gap-2">

        <button
          type="button"
          disabled={busy || cameraOn}
          onClick={startCamera}
          className="bg-red-700 hover:bg-red-800 text-white text-xs px-3 py-2 rounded disabled:opacity-50"
        >
          Take Photo
        </button>

        <button
          type="button"
          disabled={busy || cameraOn}
          onClick={() => inputRef.current?.click()}
          className="bg-neutral-800 hover:bg-neutral-700 text-xs px-3 py-2 rounded disabled:opacity-50"
        >
          Upload Photo
        </button>

        {photo && (
          <button
            type="button"
            disabled={busy || cameraOn}
            onClick={removePhoto}
            className="text-red-400 text-xs px-3 py-2 disabled:opacity-50"
          >
            Remove
          </button>
        )}

      </div>

      <p className="text-xs text-gray-400 max-w-xs">
        Use a clear portrait with a plain white or black background.
      </p>

      <div className={cameraOn ? "space-y-3" : "hidden"}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-64 rounded-lg"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={takePhoto}
            disabled={busy}
            className="bg-red-700 px-4 py-2 rounded text-sm"
          >
            Capture
          </button>

          <button
            type="button"
            onClick={stopCamera}
            className="bg-neutral-800 px-4 py-2 rounded text-sm"
          >
            Cancel
          </button>
        </div>
      </div>

      {busy && (
        <p className="text-xs text-gray-400">Processing...</p>
      )}

      {message && (
        <p role="status" className="text-xs text-gray-300 max-w-xs">
          {message}
        </p>
      )}

    </div>
  );
}