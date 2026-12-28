"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  Minus,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from "lucide-react";
import type { Product } from "@/lib/catalog";
import { categoryLabels } from "@/lib/catalog";
import BillDocument from "@/frontend/components/bill-document";
import {
  billElementToPdf,
  shareBillPdf,
  type BillOrder,
} from "@/lib/bill-pdf";

type Cart = Record<string, number>;
type Step = "shop" | "cart" | "checkout" | "success";
type Customer = { name: string; phone: string; village: string };
type VoiceLanguage = "te-IN" | "en-IN";
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
const blankCustomer: Customer = { name: "", phone: "", village: "" };
const Bi = ({ te, en }: { te: React.ReactNode; en: React.ReactNode }) => (
  <span className="bi-text">
    <span>{te}</span>
    <small>{en}</small>
  </span>
);
const productImage = (url: string, width: number, height: number) =>
  url.replace(
    "/upload/",
    `/upload/f_auto,q_auto,c_fill,w_${width},h_${height}/`,
  );

export default function CatalogApp() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [customer, setCustomer] = useState<Customer>(blankCustomer);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [step, setStep] = useState<Step>("shop");
  const [orderId, setOrderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastOrder, setLastOrder] = useState<Cart | null>(null);
  const [placedBill, setPlacedBill] = useState<BillOrder | null>(null);
  const [askWhatsApp, setAskWhatsApp] = useState(false);
  const [whatsappBusy, setWhatsappBusy] = useState(false);
  const [whatsappNote, setWhatsappNote] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState<VoiceLanguage>("te-IN");
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const successBillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((response) => response.json() as Promise<Product[]>)
      .then(setProducts);
    try {
      const savedCart = localStorage.getItem("srk-cart");
      const savedCustomer = localStorage.getItem("srk-customer");
      const savedOrder = localStorage.getItem("srk-last-order");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedCustomer)
        setCustomer({ ...blankCustomer, ...JSON.parse(savedCustomer) });
      if (savedOrder) setLastOrder(JSON.parse(savedOrder));
    } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem("srk-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    const voiceWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    setVoiceSupported(
      Boolean(
        voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition,
      ),
    );
    return () => recognitionRef.current?.stop();
  }, []);

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category))),
  ];
  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          p.active &&
          (category === "All" || p.category === category) &&
          `${p.nameTe} ${p.nameEn}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [products, category, search],
  );
  const count = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0,
  );
  const cartProducts = products.filter((p) => cart[p.id]);
  const change = (id: string, delta: number) =>
    setCart((current) => {
      const next = {
        ...current,
        [id]: Math.max(0, (current[id] || 0) + delta),
      };
      if (!next[id]) delete next[id];
      return next;
    });
  function repeatLastOrder() {
    if (!lastOrder) return;
    if (count > 0 && !window.confirm("మీ బండిలో ఉన్న వస్తువులను గత ఆర్డర్‌తో మార్చాలా?"))
      return;
    const available = new Set(
      products.filter((product) => product.active).map((product) => product.id),
    );
    const restored = Object.fromEntries(
      Object.entries(lastOrder).filter(
        ([id, quantity]) => available.has(id) && quantity > 0,
      ),
    );
    setCart(restored);
    setStep("cart");
  }

  function startVoiceSearch() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const voiceWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition =
      voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition;
    if (!Recognition) {
      alert(
        "ఈ బ్రౌజర్‌లో వాయిస్ సెర్చ్ అందుబాటులో లేదు. / Voice search is not available in this browser.",
      );
      return;
    }
    const recognition = new Recognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const spokenText = event.results[0]?.[0]?.transcript?.trim();
      if (spokenText) {
        setSearch(spokenText);
        setCategory("All");
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const remembered = {
      ...customer,
      village: String(form.get("village") || ""),
    };
    localStorage.setItem("srk-customer", JSON.stringify(remembered));
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        customerName: customer.name,
        phone: customer.phone,
        village: remembered.village,
        notes: form.get("notes"),
        items: cartProducts.map((p) => ({
          productId: p.id,
          quantity: cart[p.id],
        })),
      }),
    });
    const data = (await response.json()) as { id?: string; error?: string };
    setBusy(false);
    if (response.ok) {
      const completedOrder = { ...cart };
      localStorage.setItem("srk-last-order", JSON.stringify(completedOrder));
      setLastOrder(completedOrder);
      setPlacedBill({
        id: data.id || "",
        customerName: remembered.name,
        createdAt: new Date().toISOString(),
        items: cartProducts.map((product, index) => ({
          id: `${product.id}-${index}`,
          nameEn: product.nameEn,
          nameTe: product.nameTe,
          quantity: cart[product.id],
          unit: product.unit,
        })),
      });
      setOrderId(data.id || "");
      setCustomer(remembered);
      setCart({});
      setAskWhatsApp(true);
      setWhatsappNote("");
      setStep("success");
    } else alert(data.error || "ఆర్డర్ పంపడం సాధ్యం కాలేదు");
  }

  const whatsappUrl = placedBill
    ? `/api/whatsapp?orderId=${encodeURIComponent(placedBill.id)}`
    : null;

  async function sendBillOnWhatsApp() {
    if (!placedBill || !whatsappUrl || !successBillRef.current || whatsappBusy) return;
    setWhatsappBusy(true);
    setWhatsappNote("");
    try {
      const blob = await billElementToPdf(successBillRef.current);
      const result = await shareBillPdf(blob, placedBill.id);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      setAskWhatsApp(false);
      setWhatsappNote(
        result === "shared"
          ? "యజమాని WhatsApp చాట్‌లో PDFను పంపండి. / Send the PDF in the owner's WhatsApp chat."
          : "PDF సిద్ధమైంది. యజమాని WhatsAppలో ఆ ఫైల్‌ను అటాచ్ చేసి పంపండి. / The PDF is ready. Attach it in the owner WhatsApp chat and send.",
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setWhatsappNote(
          "WhatsApp పంపడం ఆగింది. మళ్లీ ప్రయత్నించవచ్చు. / WhatsApp sharing was cancelled. You can try again.",
        );
      } else {
        setWhatsappNote(
          "బిల్లు PDF తయారు కాలేదు. మళ్లీ ప్రయత్నించండి. / The bill PDF could not be created. Please try again.",
        );
      }
    } finally {
      setWhatsappBusy(false);
    }
  }

  if (step === "success")
    return (
      <main className="success">
        <div className="success-mark">
          <Check />
        </div>
        <p className="eyebrow">
          <Bi te="ఆర్డర్ అందింది" en="Order received" />
        </p>
        <h1>
          ధన్యవాదాలు!<small className="heading-en">Thank you!</small>
        </h1>
        <p>
          <Bi
            te="మీ హోల్‌సేల్ ఆర్డర్ SRK కిరాణాకు పంపబడింది."
            en="Your wholesale order has been sent to SRK Grocery."
          />
        </p>
        <div className="order-code">
          <small>
            <Bi te="ఆర్డర్ నంబర్" en="Order number" />
          </small>
          <strong>{orderId}</strong>
        </div>
        {askWhatsApp && (
          <div className="whatsapp-bill-prompt" role="dialog" aria-modal="true">
            <p>
              <Bi
                te="ఈ బిల్లు PDFను యజమాని WhatsAppకు పంపాలా?"
                en="Send this bill PDF to the owner on WhatsApp?"
              />
            </p>
            <div className="whatsapp-bill-actions">
              <button
                className="primary"
                type="button"
                onClick={sendBillOnWhatsApp}
                disabled={whatsappBusy}
              >
                <Bi
                  te={whatsappBusy ? "PDF తయారవుతోంది…" : "సరే, పంపండి"}
                  en={whatsappBusy ? "Preparing PDF…" : "OK, send"}
                />
              </button>
              <button
                className="repeat-order"
                type="button"
                onClick={() => setAskWhatsApp(false)}
                disabled={whatsappBusy}
              >
                <Bi te="వద్దు" en="No" />
              </button>
            </div>
          </div>
        )}
        {whatsappNote && (
          <p className="whatsapp-bill-note">
            {whatsappNote}{" "}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open WhatsApp
              </a>
            )}
          </p>
        )}
        {placedBill && (
          <BillDocument order={placedBill} billRef={successBillRef} />
        )}
        <div className="success-actions">
          <button className="repeat-order" onClick={repeatLastOrder}>
            <RotateCcw />
            <Bi te="ఈ ఆర్డర్‌ను మార్చి మళ్లీ చేయండి" en="Edit and repeat this order" />
          </button>
          <button className="primary" onClick={() => setStep("shop")}>
            <Bi te="మరిన్ని సరుకులు చూడండి" en="Browse more products" />
          </button>
        </div>
      </main>
    );

  return (
    <main>
      <header className="topbar">
        <button className="brand" onClick={() => setStep("shop")}>
          <span>SRK</span>
          <div>
            <b>శ్రీ రామ కిరాణం</b>
            <small>Wholesale Grocery</small>
          </div>
        </button>
        <a className="admin-link" href="/store">
          <Store size={18} />
          <Bi te="యజమాని" en="Owner" />
        </a>
      </header>
      {step === "shop" && (
        <>
          <section className="hero">
            <p className="eyebrow">
              <Bi te="హోల్‌సేల్ కిరాణా" en="Wholesale grocery" />
            </p>
            <h1>
              మీ దుకాణానికి కావలసిన సరుకులు,
              <br />
              <em>సులభంగా ఆర్డర్ చేయండి.</em>
            </h1>
            <p className="hero-heading-en">
              Groceries for your shop, ordered easily.
            </p>
            <p>
              <Bi
                te="కావలసిన వస్తువులు, పరిమాణం ఎంచుకోండి. ధరను మేము నిర్ధారిస్తాము."
                en="Choose the products and quantities you need. We will confirm the price."
              />
            </p>
            <div className="hero-actions">
              <div className="wholesale-badge">
                హోల్‌సేల్ మాత్రమే <span>Wholesale only</span>
              </div>
              {lastOrder && (
                <button
                  className="repeat-order hero-repeat"
                  onClick={repeatLastOrder}
                >
                  <RotateCcw />
                  <Bi te="గత ఆర్డర్ మళ్లీ చేయండి" en="Repeat last order" />
                </button>
              )}
            </div>
          </section>
          <section className="catalog">
            <div className="search-row">
              <div className="search">
                <Search />
                <input
                  aria-label="సరుకులు వెతకండి / Search products"
                  placeholder="సరుకులు వెతకండి / Search products"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X />
                  </button>
                )}
              </div>
              <div className="voice-search">
                <label>
                  <span className="sr-only">Voice search language</span>
                  <select
                    value={voiceLanguage}
                    onChange={(event) =>
                      setVoiceLanguage(event.target.value as VoiceLanguage)
                    }
                  >
                    <option value="te-IN">తెలుగు</option>
                    <option value="en-IN">English</option>
                  </select>
                </label>
                <button
                  type="button"
                  className={listening ? "listening" : ""}
                  onClick={startVoiceSearch}
                  disabled={!voiceSupported}
                  aria-label={
                    listening ? "Stop listening" : "Start voice search"
                  }
                >
                  {listening ? <MicOff /> : <Mic />}
                  <Bi
                    te={listening ? "వింటోంది…" : "మాట్లాడండి"}
                    en={listening ? "Listening…" : "Speak"}
                  />
                </button>
              </div>
            </div>
            <div className="categories">
              {categories.map((item) => (
                <button
                  key={item}
                  className={category === item ? "active" : ""}
                  onClick={() => setCategory(item)}
                >
                  {categoryLabels[item]}
                  <span>{item}</span>
                </button>
              ))}
            </div>
            <div className="section-title">
              <div>
                <p className="eyebrow">
                  <Bi te="సరుకుల జాబితా" en="Product catalogue" />
                </p>
                <h2>
                  {categoryLabels[category] || category}
                  <small className="heading-en">{category}</small>
                </h2>
              </div>
              <span>
                <Bi
                  te={`${filtered.length} వస్తువులు`}
                  en={`${filtered.length} products`}
                />
              </span>
            </div>
            <div className="grid">
              {filtered.map((product) => (
                <article className="product" key={product.id}>
                  <div className="product-art">
                    {product.imageUrl ? (
                      <img
                        src={productImage(product.imageUrl, 480, 360)}
                        srcSet={`${productImage(product.imageUrl, 240, 180)} 240w, ${productImage(product.imageUrl, 480, 360)} 480w, ${productImage(product.imageUrl, 800, 600)} 800w`}
                        sizes="(max-width: 500px) 46vw, (max-width: 860px) 48vw, 25vw"
                        width="480"
                        height="360"
                        loading="lazy"
                        alt={
                          product.imageAltTe ||
                          product.imageAltEn ||
                          product.nameTe
                        }
                      />
                    ) : (
                      product.emoji
                    )}
                  </div>
                  <div>
                    <h3>{product.nameTe}</h3>
                    <p>{product.nameEn}</p>
                    <small>
                      <Bi
                        te={`ఒక్కో ${product.unit} · ధర తరువాత నిర్ధారణ`}
                        en={`Per ${product.unit} · price confirmed later`}
                      />
                    </small>
                  </div>
                  {cart[product.id] ? (
                    <div className="qty">
                      <button
                        onClick={() => change(product.id, -1)}
                        aria-label="తగ్గించండి"
                      >
                        <Minus />
                      </button>
                      <b>{cart[product.id]}</b>
                      <button
                        onClick={() => change(product.id, 1)}
                        aria-label="పెంచండి"
                      >
                        <Plus />
                      </button>
                    </div>
                  ) : (
                    <button
                      className="add"
                      onClick={() => change(product.id, 1)}
                    >
                      <Plus />
                      <Bi te="జోడించండి" en="Add" />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      {step === "cart" && (
        <section className="panel">
          <button className="back" onClick={() => setStep("shop")}>
            <ChevronLeft />
            <Bi te="సరుకుల జాబితాకు తిరిగి" en="Back to products" />
          </button>
          <p className="eyebrow">
            <Bi te="మీ బండి" en="Your cart" />
          </p>
          <h1>
            మీ ఆర్డర్<small className="heading-en">Your order</small>
          </h1>
          {cartProducts.map((product) => (
            <article className="cart-row" key={product.id}>
              <div className="cart-emoji">
                {product.imageUrl ? (
                  <img
                    src={productImage(product.imageUrl, 120, 120)}
                    width="60"
                    height="60"
                    loading="lazy"
                    alt={product.imageAltTe || product.nameTe}
                  />
                ) : (
                  product.emoji
                )}
              </div>
              <div className="grow">
                <h3>{product.nameTe}</h3>
                <p>
                  {product.nameEn} · {product.unit}
                </p>
              </div>
              <div className="qty">
                <button onClick={() => change(product.id, -1)}>
                  <Minus />
                </button>
                <b>{cart[product.id]}</b>
                <button onClick={() => change(product.id, 1)}>
                  <Plus />
                </button>
              </div>
              <button
                className="trash"
                onClick={() => change(product.id, -cart[product.id])}
              >
                <Trash2 />
              </button>
            </article>
          ))}
          <div className="cart-note">
            <Bi
              te="ఆర్డర్ అందుకున్న తరువాత దుకాణం ధరను నిర్ధారిస్తుంది."
              en="The store will confirm prices after receiving your order."
            />
          </div>
          <button
            className="primary wide"
            disabled={!count}
            onClick={() => setStep("checkout")}
          >
            <Bi te="వివరాలు నమోదు చేయండి" en="Enter your details" />
          </button>
        </section>
      )}
      {step === "checkout" && (
        <section className="panel">
          <button className="back" onClick={() => setStep("cart")}>
            <ChevronLeft />
            <Bi te="ఆర్డర్‌కు తిరిగి" en="Back to order" />
          </button>
          <p className="eyebrow">
            <Bi te="చివరి దశ" en="Final step" />
          </p>
          <h1>
            మీ వివరాలు<small className="heading-en">Your details</small>
          </h1>
          <form onSubmit={submit}>
            <label>
              <Bi te="పేరు" en="Name" />
              <input
                name="name"
                required
                minLength={2}
                autoComplete="name"
                value={customer.name}
                onChange={(e) =>
                  setCustomer({ ...customer, name: e.target.value })
                }
              />
            </label>
            <label>
              <Bi te="ఫోన్ నంబర్" en="Phone number" />
              <input
                name="phone"
                required
                minLength={8}
                inputMode="tel"
                autoComplete="tel"
                value={customer.phone}
                onChange={(e) =>
                  setCustomer({ ...customer, phone: e.target.value })
                }
              />
            </label>
            <label>
              <Bi te="గ్రామం లేదా చిరునామా" en="Village or address" />
              <input
                name="village"
                autoComplete="street-address"
                defaultValue={customer.village}
              />
            </label>
            <label>
              <Bi te="సూచనలు" en="Notes" />
              <textarea
                name="notes"
                rows={3}
                placeholder="బ్రాండ్ లేదా డెలివరీ సూచనలు…"
              />
            </label>
            <div className="summary">
              <b>
                <Bi te={`${count} వస్తువులు`} en={`${count} products`} />
              </b>
              <span>
                <Bi te="హోల్‌సేల్ ఆర్డర్" en="Wholesale order" />
              </span>
            </div>
            <button className="primary wide" disabled={busy}>
              {busy ? (
                <Bi te="పంపుతున్నాము…" en="Sending…" />
              ) : (
                <Bi te="ఆర్డర్ పంపండి" en="Place order" />
              )}
            </button>
          </form>
        </section>
      )}
      {step === "shop" && count > 0 && (
        <button className="cart-bar" onClick={() => setStep("cart")}>
          <span>
            <ShoppingBag />
            <Bi te={`${count} వస్తువులు`} en={`${count} products`} />
          </span>
          <b>
            <Bi te="ఆర్డర్ చూడండి" en="View order" />
          </b>
        </button>
      )}
    </main>
  );
}
