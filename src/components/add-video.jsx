import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./add-video.css";

export function Addvideos() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const thumbInputRef = useRef(null);

  /**
   * Course form state
   *
   * title               : string
   *   - Course title. Required. Bound to the title text input.
   *
   * publisher           : string
   *   - Publisher / author name. Required. Bound to publisher text input.
   *
   * description         : string
   *   - Detailed course description. Required. Bound to textarea.
   *
   * files               : File[]
   *   - Array of selected video File objects. Populated from the
   *     file input / drag-and-drop. Used when building FormData for upload.
   *
   * thumbnail           : File|null
   *   - Selected thumbnail image File. Required. Stored to upload with form.
   *
   * thumbnailPreview    : string|null
   *   - Object URL (from URL.createObjectURL) for client-side preview of the thumbnail.
   *     Remember to revoke with URL.revokeObjectURL when the preview is removed/unmounted.
   *
   * dragOver            : boolean
   *   - UI state: true while the user drags files over the drop area (applies hover styles).
   *
   * selectedPriceId     : number|null
   *   - ID of the chosen price option from the select list. Required for validation.
   *
   * errors              : Record<string, string>
   *   - Map of validation error messages for form fields (e.g. { title: "...", files: "..." }).
   *
   * isPicking           : boolean
   *   - Lock used to prevent the native file picker from reopening accidentally (mouse/touch debounce).
   *
   * showConfirm         : boolean
   *   - When true, shows the "Are you sure? You have unsaved changes" confirmation dialog.
   */
  const [title, setTitle] = useState("");
  const [publisher, setPublisher] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]); // File[]
  const [thumbnail, setThumbnail] = useState(null); // File
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedPriceId, setSelectedPriceId] = useState(null);
  const [errors, setErrors] = useState({});
  const [isPicking, setIsPicking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // added states to fix ESLint no-undef errors used in handleSubmit
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const prices = [
    { id: 1, amount: 5 },
    { id: 2, amount: 10 },
    { id: 3, amount: 20 },
    { id: 4, amount: 30 },
    { id: 5, amount: 40 },
    { id: 6, amount: 50 },
    { id: 7, amount: 60 },
    { id: 8, amount: 70 },
    { id: 9, amount: 80 },
    { id: 10, amount: 90 },
    { id: 11, amount: 100 },
  ];

  useEffect(() => {
    if (fileInputRef.current) fileInputRef.current.tabIndex = -1;
  }, []);

  useEffect(() => {
    // lock background scroll while modal open
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev || ""; };
  }, []);

  const handleClose = () => {
    // perform actual close / navigate away
    if (window.history.length > 1) navigate(-1);
    else navigate("/addvideos");
  };

  // NEW: determine if any field has data
  const isDirty = () => {
    return (
      (title && title.trim().length > 0) ||
      (publisher && publisher.trim().length > 0) ||
      (description && description.trim().length > 0) ||
      (files && files.length > 0) ||
      (thumbnail) ||
      (selectedPriceId !== null && selectedPriceId !== undefined)
    );
  };

  // NEW: attempt to close - confirm if dirty
  const attemptClose = () => {
    if (isDirty()) setShowConfirm(true);
    else handleClose();
  };

  const confirmDiscard = () => {
    setShowConfirm(false);
    handleClose();
  };

  const cancelDiscard = () => {
    setShowConfirm(false);
  };

  const acceptsVideo = (f) => {
    if (!f) return false;
    if (f.type && f.type.startsWith("video/")) return true;
    return /\.(mp4|mov|mkv|webm|avi|flv|ogg|wmv)$/i.test(f.name);
  };

  const onFilesPicked = (pickedFiles) => {
    const newFiles = Array.from(pickedFiles).filter((f) => acceptsVideo(f));
    if (newFiles.length) setFiles((prev) => [...prev, ...newFiles]);
    return newFiles.length;
  };

  const handleFileInputChange = (e) => {
    try {
      if (e.target.files) onFilesPicked(e.target.files);
    } finally {
      // reset input so same file can be picked again later
      try { e.target.value = null; } catch (err) {}
      setIsPicking(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer && e.dataTransfer.files) {
      onFilesPicked(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const removeFileAt = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeAllFiles = () => setFiles([]);

  const validate = () => {
    const err = {};
    if (!title.trim()) err.title = "Course title is required";
    if (!publisher.trim()) err.publisher = "Publisher is required";
    if (!description.trim()) err.description = "Description is required";
    if (!files.length) err.files = "At least one video file is required";
    if (!thumbnail) err.thumbnail = "Thumbnail image is required";
    if (!selectedPriceId) err.price = "Please choose a price";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setBusy(true);
    setMessage("");

    try {
      // 1) Call backend to get presigned upload URLs
      const backendBase = "http://localhost:8081"; // adjust if your backend runs elsewhere
      const prepareResp = await fetch(`${backendBase}/api/courses/prepare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_name: title.trim(),
          videos: files.map((f) => f.name),
          thumbnail_name: thumbnail ? thumbnail.name : null,
          thumbnail_type: thumbnail ? thumbnail.type : null, // send MIME so backend can sign Content-Type if desired
        }),
      });

      if (!prepareResp.ok) {
        const text = await prepareResp.text();
        throw new Error(`Prepare failed ${prepareResp.status}: ${text}`);
      }
      const prepareData = await prepareResp.json();
      const { videoUploadUrls = [], imageUpload } = prepareData;
      const { imageUploadUrl, imageKey, image_url, contentType } = imageUpload;

      // PUT thumbnail using the actual file MIME (must match signed ContentType if backend signed it)
      const thumbResp = await fetch(imageUploadUrl, {
        method: "PUT",
        headers: { "Content-Type": thumbnail.type || contentType || "application/octet-stream" },
        // DO NOT add x-amz-acl header here — backend will set ACL after confirm
        body: thumbnail,
      });
      if (!thumbResp.ok) throw new Error(`Thumbnail upload failed ${thumbResp.status}`);

      // 3) Upload each video to its presigned URL (PUT)
      for (const file of files) {
        const match = videoUploadUrls.find((v) => v.video_name === file.name);
        if (!match) {
          throw new Error(`No upload URL returned for video: ${file.name}`);
        }
        const videoResp = await fetch(match.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        });

        if (!videoResp.ok) {
          throw new Error(`Video upload failed ${videoResp.status}`);
        }
      }

      // 4) Confirm to backend that uploads completed and create course record
      const priceObj = prices.find((p) => p.id === selectedPriceId);
      const confirmBody = {
        course_name: title.trim(),
        description: description.trim(),
        price: priceObj ? priceObj.amount : null,
        teacher: publisher.trim(),
        videos: videoUploadUrls.map((v) => ({ video_name: v.video_name, key: v.key })),
        image_url: image_url || "",
        image_key: imageKey, // include key so backend can set ACL
      };

      const confirmResp = await fetch(`${backendBase}/api/courses/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(confirmBody),
      });

      if (!confirmResp.ok) {
        const text = await confirmResp.text();
        throw new Error(`Confirm failed ${confirmResp.status}: ${text}`);
      }

      const confirmData = await confirmResp.json();
      setMessage("Course created successfully");
      console.log("confirm result", confirmData);
      handleClose();
    } catch (err) {
      console.error("submit error:", err);
      setMessage(err.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const openFilePicker = (e) => {
    if (isPicking) return;
    setIsPicking(true);
    fileInputRef.current && fileInputRef.current.click();
  };

  // NEW: handle thumbnail selection
  const handleThumbnailChange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!f.type || !f.type.startsWith("image/")) {
      setErrors((s) => ({ ...s, thumbnail: "Please select an image file" }));
      return;
    }
    setErrors((s) => ({ ...s, thumbnail: undefined }));
    setThumbnail(f);
    // preview
    const url = URL.createObjectURL(f);
    setThumbnailPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    // reset input so same file can be reselected later
    try { e.target.value = null; } catch {}
  };

  const removeThumbnail = () => {
    if (thumbnailPreview) {
      URL.revokeObjectURL(thumbnailPreview);
      setThumbnailPreview(null);
    }
    setThumbnail(null);
    setErrors((s) => ({ ...s, thumbnail: undefined }));
  };

  // cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    };
  }, [thumbnailPreview]);

  return (
    <div className="modal-backdrop" onClick={attemptClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={attemptClose} aria-label="Close">
          {'\u00D7'}
        </button>

        <h2 className="modal-title">Create Course</h2>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {/* THUMBNAIL FIELD (required) */}
          <label className="field thumbnail-field">
            <div className="label-text">Thumbnail Image *</div>

            <div className="thumb-wrapper">
              {thumbnailPreview ? (
                <div className="thumb-preview">
                  <img src={thumbnailPreview} alt="thumbnail preview" />
                  <div className="thumb-actions">
                    <button type="button" className="cancel-btn" onClick={removeThumbnail}>Remove</button>
                  </div>
                </div>
              ) : (
                <div
                  className="file-drop thumb-drop"
                  onClick={() => thumbInputRef.current && thumbInputRef.current.click()}
                >
                  <div className="hint">Click to choose thumbnail image</div>
                  <div className="hint muted">JPEG/PNG recommended</div>
                </div>
              )}
              <input
                ref={thumbInputRef}
                type="file"
                accept="image/*"
                className="hidden-visually"
                onChange={handleThumbnailChange}
              />
            </div>

            {errors.thumbnail && <div className="field-error">{errors.thumbnail}</div>}
          </label>

          <label className="field">
            <span className="label-text">Course Title *</span>
            <input
              name="title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <div className="field-error">{errors.title}</div>}
          </label>

          <label className="field">
            <span className="label-text">Publisher *</span>
            <input
              name="publisher"
              type="text"
              required
              maxLength={128}
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
            />
            {errors.publisher && <div className="field-error">{errors.publisher}</div>}
          </label>

          <label className="field">
            <span className="label-text">Course Description *</span>
            <textarea
              name="description"
              rows={6}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <div className="field-error">{errors.description}</div>}
          </label>

          <div className="field">
            <div className="label-text">Video(s) *</div>

            <div
              className={`file-drop ${dragOver ? "drag-over" : ""}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={() => setDragOver(false)}
              onMouseDown={openFilePicker}
              role="button"
              aria-label="Select video files"
            >
              <input
                ref={fileInputRef}
                className="hidden-visually"
                type="file"
                accept="video/*"
                multiple
                onChange={handleFileInputChange}
              />
              <div className="hint">{files.length ? `${files.length} video(s) selected` : "Drop videos here or click to select (multiple allowed)"}</div>
              <div className="hint muted">You may add more than 10 videos</div>
            </div>

            <div className="file-controls">
              <div className="file-counter">{files.length} selected</div>
              {files.length > 0 && (
                <button type="button" className="cancel-btn" onClick={removeAllFiles}>
                  Remove all
                </button>
              )}
            </div>

            {errors.files && <div className="field-error">{errors.files}</div>}

            {files.length > 0 && (
              <div className="file-list" aria-live="polite">
                {files.map((f, i) => (
                  <div className="file-item" key={`${f.name}-${i}`}>
                    <div className="meta">{`${f.name} \u2022 ${(f.size / (1024*1024)).toFixed(2)} MB`}</div>
                    <div>
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => removeFileAt(i)}
                        aria-label={`Remove ${f.name}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="field">
            <div className="price-row">
              <div className="label-text">Choose price *</div>
              <select
                name="price"
                className="price-select"
                value={selectedPriceId ?? ""}
                onChange={(e) =>
                  setSelectedPriceId(e.target.value ? Number(e.target.value) : null)
                }
                required
              >
                <option value="">Select price</option>
                {prices.map((p) => (
                  <option key={p.id} value={p.id}>
                    ${p.amount}
                  </option>
                ))}
              </select>
            </div>
            {errors.price && <div className="field-error">{errors.price}</div>}
          </label>

          <div className="actions">
            <button type="button" className="cancel-btn" onClick={attemptClose}>
              Cancel
            </button>
            <button type="submit" className="save-btn">
              Submit
            </button>
          </div>
        </form>

        {/* CONFIRM DIALOG */}
        {showConfirm && (
          <div className="confirm-overlay" role="dialog" aria-modal="true">
            <div className="confirm-box">
              <p className="confirm-text">Are you sure? You have unsaved changes.</p>
              <div className="confirm-actions">
                <button className="cancel-btn" onClick={cancelDiscard}>Continue editing</button>
                <button className="save-btn" onClick={confirmDiscard}>Discard</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Addvideos;

