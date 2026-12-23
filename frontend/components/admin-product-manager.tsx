"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ImagePlus,
  LogOut,
  PackagePlus,
  Pencil,
  RefreshCw,
  Save,
  Users,
  Trash2,
} from "lucide-react";

type Product = {
  id: string;
  nameEn: string;
  nameTe: string;
  category: string;
  unit: string;
  emoji: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  imageVersion: number | null;
  imageAltTe: string;
  imageAltEn: string;
  active: boolean;
  sortOrder: number;
};
type Draft = Omit<Product, "active"> & { active?: boolean };
type SignatureResponse = {
  error?: string;
  cloudName: string;
  apiKey: string;
  folder: string;
  timestamp: number;
  signature: string;
};
type UploadResponse = {
  error?: { message?: string };
  secure_url: string;
  public_id: string;
  version: number;
};
const blank: Draft = {
  id: "",
  nameEn: "",
  nameTe: "",
  category: "",
  unit: "kg",
  emoji: "🛒",
  imageUrl: null,
  imagePublicId: null,
  imageVersion: null,
  imageAltTe: "",
  imageAltEn: "",
  sortOrder: 0,
};

function slug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
function optimizedImage(url: string) {
  return url.replace("/upload/", "/upload/f_auto,q_auto,c_fill,w_480,h_360/");
}

export default function AdminProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((product) => product.category))).sort(),
    [products],
  );

  async function load() {
    const response = await fetch("/api/admin/products", { cache: "no-store" });
    if (response.status === 401) return (window.location.href = "/admin/login");
    setProducts(response.ok ? ((await response.json()) as Product[]) : []);
  }
  useEffect(() => {
    load();
  }, []);

  function edit(product?: Product) {
    setEditingId(product?.id ?? null);
    setDraft(
      product ? { ...product } : { ...blank, sortOrder: products.length + 1 },
    );
    setMessage("");
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/"))
      throw new Error("Please choose an image file.");
    if (file.size > 8 * 1024 * 1024)
      throw new Error("Image must be smaller than 8 MB.");
    if (!draft.category.trim())
      throw new Error("Choose a category before uploading the image.");
    const signatureResponse = await fetch("/api/admin/images/signature", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ category: draft.category }),
    });
    const signature = (await signatureResponse.json()) as SignatureResponse;
    if (!signatureResponse.ok)
      throw new Error(signature.error || "Image service is not configured.");
    const body = new FormData();
    body.set("file", file);
    body.set("api_key", signature.apiKey);
    body.set("timestamp", String(signature.timestamp));
    body.set("folder", signature.folder);
    body.set("signature", signature.signature);
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
      { method: "POST", body },
    );
    const uploaded = (await response.json()) as UploadResponse;
    if (!response.ok)
      throw new Error(uploaded.error?.message || "Image upload failed.");
    setDraft((current) => ({
      ...current,
      imageUrl: uploaded.secure_url,
      imagePublicId: uploaded.public_id,
      imageVersion: uploaded.version,
      imageAltTe: current.imageAltTe || current.nameTe,
      imageAltEn: current.imageAltEn || current.nameEn,
    }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const payload = { ...draft, id: draft.id || slug(draft.nameEn) };
    const response = await fetch(
      editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    if (!response.ok)
      return setMessage(data.error || "Could not save product.");
    setMessage("సేవ్ అయింది / Product saved");
    await load();
    setEditingId(payload.id);
    setDraft(payload);
  }

  async function setActive(product: Product, active: boolean) {
    await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active }),
    });
    load();
  }

  return (
    <main className="admin product-admin">
      <header>
        <a href="/admin">
          <ArrowLeft />
          ఆర్డర్లు / Orders
        </a>
        <div>
          <p className="eyebrow">SRK యజమాని డెస్క్</p>
          <h1>సరుకులు / Products</h1>
        </div>
        <div className="admin-session-actions">
          <a href="/admin/admins">
            <Users />
            అడ్మిన్లు / Admins
          </a>
          <button onClick={load}>
            <RefreshCw />
            రిఫ్రెష్
          </button>
          <form method="post" action="/api/admin/logout">
            <button>
              <LogOut />
              లాగ్ అవుట్
            </button>
          </form>
        </div>
      </header>
      <section className="product-admin-toolbar">
        <div>
          <b>{products.length} products</b>
          <span>
            {products.filter((product) => product.active).length} active
          </span>
        </div>
        <button className="primary" onClick={() => edit()}>
          <PackagePlus />
          కొత్త సరుకు / Add product
        </button>
      </section>
      {message && <div className="admin-message">{message}</div>}
      <div className="product-admin-layout">
        <section className="admin-product-list">
          {products.map((product) => (
            <article
              key={product.id}
              className={!product.active ? "inactive" : ""}
            >
              <div className="admin-product-image">
                {product.imageUrl ? (
                  <img
                    src={optimizedImage(product.imageUrl)}
                    alt={product.imageAltEn || product.nameEn}
                  />
                ) : (
                  <span>{product.emoji}</span>
                )}
              </div>
              <div className="grow">
                <h2>{product.nameTe}</h2>
                <p>{product.nameEn}</p>
                <small>
                  {product.category} · {product.unit}
                </small>
              </div>
              <div className="admin-product-actions">
                <button onClick={() => edit(product)}>
                  <Pencil />
                  Edit
                </button>
                <button onClick={() => setActive(product, !product.active)}>
                  {product.active ? "Disable" : "Enable"}
                </button>
              </div>
            </article>
          ))}
        </section>
        <aside className="product-editor">
          <h2>
            {editingId
              ? "సరుకు మార్చండి / Edit product"
              : "కొత్త సరుకు / New product"}
          </h2>
          <form onSubmit={save}>
            <label>
              తెలుగు పేరు <small>Telugu name</small>
              <input
                required
                value={draft.nameTe}
                onChange={(event) =>
                  setDraft({ ...draft, nameTe: event.target.value })
                }
              />
            </label>
            <label>
              English name
              <input
                required
                value={draft.nameEn}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    nameEn: event.target.value,
                    id: editingId ? draft.id : slug(event.target.value),
                  })
                }
              />
            </label>
            <label>
              Product ID
              <input
                required
                pattern="[a-z0-9-]+"
                disabled={Boolean(editingId)}
                value={draft.id}
                onChange={(event) =>
                  setDraft({ ...draft, id: slug(event.target.value) })
                }
              />
            </label>
            <div className="editor-grid">
              <label>
                Category
                <input
                  list="product-categories"
                  required
                  value={draft.category}
                  onChange={(event) =>
                    setDraft({ ...draft, category: event.target.value })
                  }
                />
                <datalist id="product-categories">
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </datalist>
              </label>
              <label>
                Unit
                <input
                  required
                  value={draft.unit}
                  onChange={(event) =>
                    setDraft({ ...draft, unit: event.target.value })
                  }
                />
              </label>
            </div>
            <div className="editor-grid">
              <label>
                Emoji
                <input
                  value={draft.emoji}
                  onChange={(event) =>
                    setDraft({ ...draft, emoji: event.target.value })
                  }
                />
              </label>
              <label>
                Sort order
                <input
                  type="number"
                  min="0"
                  value={draft.sortOrder}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      sortOrder: Number(event.target.value),
                    })
                  }
                />
              </label>
            </div>
            <div className="image-editor">
              {draft.imageUrl ? (
                <img
                  src={optimizedImage(draft.imageUrl)}
                  alt="Product preview"
                />
              ) : (
                <div>{draft.emoji}</div>
              )}
              <label className="image-upload">
                <ImagePlus />
                {draft.imageUrl ? "Change image" : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    setBusy(true);
                    try {
                      await uploadImage(file);
                    } catch (error) {
                      setMessage(
                        error instanceof Error
                          ? error.message
                          : "Upload failed",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
              {draft.imageUrl && (
                <button
                  type="button"
                  className="remove-image"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      imageUrl: null,
                      imagePublicId: null,
                      imageVersion: null,
                    })
                  }
                >
                  <Trash2 />
                  Remove image
                </button>
              )}
            </div>
            <label>
              తెలుగు చిత్రం వివరణ <small>Telugu image description</small>
              <input
                value={draft.imageAltTe}
                onChange={(event) =>
                  setDraft({ ...draft, imageAltTe: event.target.value })
                }
              />
            </label>
            <label>
              English image description
              <input
                value={draft.imageAltEn}
                onChange={(event) =>
                  setDraft({ ...draft, imageAltEn: event.target.value })
                }
              />
            </label>
            <button className="primary wide" disabled={busy}>
              <Save />
              {busy ? "Saving…" : "సేవ్ చేయండి / Save product"}
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
