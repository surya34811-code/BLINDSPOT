"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, ShieldAlert, CheckCircle2, Lock, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Navbar, type NavbarUser } from "@/components/Navbar";

interface MetaOption {
  id: string;
  name: string;
  zone?: string;
}

export function ReportFormClient({
  user,
  kind,
}: {
  user: NavbarUser;
  kind: "LOST" | "FOUND";
}) {
  const router = useRouter();
  const isLost = kind === "LOST";

  const [categories, setCategories] = useState<MetaOption[]>([]);
  const [locations, setLocations] = useState<MetaOption[]>([]);

  const [itemName, setItemName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [color, setColor] = useState("");
  const [distinguishingCharacteristics, setDistinguishingCharacteristics] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [dateValue, setDateValue] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeValue, setTimeValue] = useState("");
  const [physicalStorageInfo, setPhysicalStorageInfo] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/meta")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          setCategories(data.categories ?? []);
          setLocations(data.locations ?? []);
          if (data.categories?.[0]) setCategoryId(data.categories[0].id);
          if (data.locations?.[0]) setLocationId(data.locations[0].id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setImageFile(null);
      setPreviewUrl(null);
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError("Only JPEG, PNG, and WebP images are permitted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image file must be 5 MB or smaller.");
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("itemName", itemName);
      formData.append("categoryId", categoryId);
      formData.append("locationId", locationId);
      formData.append("description", description);
      formData.append("brand", brand);
      formData.append("color", color);

      if (isLost) {
        formData.append("distinguishingCharacteristics", distinguishingCharacteristics);
        formData.append("lastSeenDetail", locationDetail);
        formData.append("lostDate", dateValue);
        formData.append("lostTimeApprox", timeValue);
      } else {
        formData.append("foundDetail", locationDetail);
        formData.append("foundDate", dateValue);
        formData.append("foundTimeApprox", timeValue);
        formData.append("physicalStorageInfo", physicalStorageInfo);
      }

      if (imageFile) {
        formData.append("image", imageFile);
      }

      const endpoint = isLost ? "/api/reports/lost" : "/api/reports/found";
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to submit report.");
        setFieldErrors(data.fieldErrors ?? {});
        setSubmitting(false);
        return;
      }

      router.push(`/dashboard/reports/${data.report.id}`);
      router.refresh();
    } catch {
      setError("Network error submitting report.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-[#789575]">
      <Navbar user={user} />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#789575] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <div className="glass-card mt-4 rounded-2xl p-6 sm:p-8">
          <div className="border-b border-[#789575]/25 pb-5">
            <span className="inline-block rounded-full bg-[#789575] px-3 py-1 font-mono text-[11px] font-bold text-[#E5E8CE]">
              {isLost ? "LOST ITEM INTAKE" : "FOUND ITEM INTAKE"}
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold text-[#789575] sm:text-3xl">
              {isLost ? "Report a Lost Item" : "Report a Found Item"}
            </h1>
            <p className="mt-1.5 text-sm text-[#789575]/85">
              {isLost
                ? "Provide specific details so authorized staff and future AI matching can verify your belonging."
                : "Log where the item was discovered and where it is safely stored. Physical storage info is hidden from unauthorized users."}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#789575] bg-[#789575] p-3.5 text-xs font-medium text-[#E5E8CE]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="itemName" className="block text-xs font-semibold text-[#789575]">
                  Item Name *
                </label>
                <input
                  id="itemName"
                  type="text"
                  required
                  maxLength={120}
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder={isLost ? "e.g., Silver MacBook Air 13" : "e.g., Black Leather Wallet"}
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
                {fieldErrors.itemName && (
                  <p className="mt-1 text-xs font-semibold text-[#789575]">
                    {fieldErrors.itemName[0]}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="categoryId" className="block text-xs font-semibold text-[#789575]">
                  Item Category *
                </label>
                <select
                  id="categoryId"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] focus:border-[#789575] focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="brand" className="block text-xs font-semibold text-[#789575]">
                  Brand (Optional)
                </label>
                <input
                  id="brand"
                  type="text"
                  maxLength={80}
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g., Apple, Sony, Hydro Flask"
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="color" className="block text-xs font-semibold text-[#789575]">
                  Primary Color (Optional)
                </label>
                <input
                  id="color"
                  type="text"
                  maxLength={60}
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="e.g., Matte Teal, Space Gray"
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-xs font-semibold text-[#789575]">
                Description *
              </label>
              <textarea
                id="description"
                required
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the item, model, case, or context..."
                className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs font-semibold text-[#789575]">
                  {fieldErrors.description[0]}
                </p>
              )}
            </div>

            {isLost ? (
              <div>
                <label
                  htmlFor="distinguishingCharacteristics"
                  className="block text-xs font-semibold text-[#789575]"
                >
                  Distinguishing Characteristics * (Protected for ownership verification)
                </label>
                <textarea
                  id="distinguishingCharacteristics"
                  required
                  rows={2}
                  maxLength={1000}
                  value={distinguishingCharacteristics}
                  onChange={(e) => setDistinguishingCharacteristics(e.target.value)}
                  placeholder="e.g., Stickers, engraving, crack on bottom corner, keychain attached"
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
                {fieldErrors.distinguishingCharacteristics && (
                  <p className="mt-1 text-xs font-semibold text-[#789575]">
                    {fieldErrors.distinguishingCharacteristics[0]}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-[#789575]/45 bg-[#789575]/10 p-4">
                <label
                  htmlFor="physicalStorageInfo"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#789575]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Current Physical Storage Location * (Restricted Access)
                </label>
                <input
                  id="physicalStorageInfo"
                  type="text"
                  required
                  maxLength={300}
                  value={physicalStorageInfo}
                  onChange={(e) => setPhysicalStorageInfo(e.target.value)}
                  placeholder="e.g., Turned in to Main Security Desk — Locker B4"
                  className="mt-2 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE] px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-[#789575]/80">
                  Hidden from other students/faculty; visible only to you and Security/Admin staff.
                </p>
                {fieldErrors.physicalStorageInfo && (
                  <p className="mt-1 text-xs font-semibold text-[#789575]">
                    {fieldErrors.physicalStorageInfo[0]}
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="locationId" className="block text-xs font-semibold text-[#789575]">
                  {isLost ? "Last-Seen Campus Location *" : "Found Campus Location *"}
                </label>
                <select
                  id="locationId"
                  required
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] focus:border-[#789575] focus:outline-none"
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="locationDetail" className="block text-xs font-semibold text-[#789575]">
                  Specific Room / Spot (Optional)
                </label>
                <input
                  id="locationDetail"
                  type="text"
                  maxLength={240}
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="e.g., 2nd Floor Study Table #8"
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] placeholder:text-[#789575]/55 focus:border-[#789575] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="dateValue" className="block text-xs font-semibold text-[#789575]">
                  {isLost ? "Approximate Date *" : "Found Date *"}
                </label>
                <input
                  id="dateValue"
                  type="date"
                  required
                  value={dateValue}
                  onChange={(e) => setDateValue(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] focus:border-[#789575] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="timeValue" className="block text-xs font-semibold text-[#789575]">
                  {isLost ? "Approximate Time (Optional)" : "Found Time (Optional)"}
                </label>
                <input
                  id="timeValue"
                  type="time"
                  value={timeValue}
                  onChange={(e) => setTimeValue(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#789575]/45 bg-[#E5E8CE]/90 px-3.5 py-2.5 text-sm text-[#789575] focus:border-[#789575] focus:outline-none"
                />
              </div>
            </div>

            {/* Image Upload with Preview */}
            <div>
              <label htmlFor="imageUpload" className="block text-xs font-semibold text-[#789575]">
                {isLost ? "Optional Reference Photograph" : "Item Photograph (Encouraged)"}
              </label>
              <div className="mt-1.5 rounded-xl border border-dashed border-[#789575]/55 bg-[#E5E8CE]/70 p-4">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <UploadCloud className="h-8 w-8 text-[#789575]" />
                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-xs font-bold text-[#789575]">
                      JPEG, PNG, or WebP up to 5 MB
                    </p>
                    <p className="text-[11px] text-[#789575]/80">
                      Validated by file signature and stored privately outside public webroot.
                    </p>
                  </div>
                  <input
                    id="imageUpload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="text-xs text-[#789575] file:mr-3 file:rounded-lg file:border-0 file:bg-[#789575] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#E5E8CE] hover:file:opacity-90"
                  />
                </div>
                {previewUrl && (
                  <div className="mt-4 flex items-center gap-4 border-t border-[#789575]/25 pt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Uploaded item preview"
                      className="h-24 w-24 rounded-xl border border-[#789575]/45 object-cover"
                    />
                    <div className="text-xs text-[#789575]">
                      <p className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Preview Ready
                      </p>
                      <p className="mt-1 text-[#789575]/80">{imageFile?.name}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href="/dashboard"
                className="rounded-xl border border-[#789575]/50 px-4 py-2.5 text-sm font-semibold text-[#789575] hover:bg-[#789575]/10"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#789575] px-6 py-2.5 text-sm font-bold text-[#E5E8CE] shadow-lg shadow-[#789575]/25 transition hover:opacity-90 disabled:opacity-60"
              >
                {submitting
                  ? "Submitting Report..."
                  : isLost
                    ? "Submit Lost Report"
                    : "Submit Found Report"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
