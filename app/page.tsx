"use client";
import { useState } from "react";

type Modo = "foto" | "manual";
type Dieta = "normal" | "alta-proteina" | "baja-calorias" | "vegetariano" | "vegano" | "sin-gluten" | "keto";
type Cocina = "cualquiera" | "española" | "italiana" | "asiatica" | "mexicana";
type Tiempo = "15" | "30" | "60";

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [ingredientes, setIngredientes] = useState<string>("");
  const [recetas, setRecetas] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [modo, setModo] = useState<Modo>("foto");
  const [dieta, setDieta] = useState<Dieta>("normal");
  const [cocina, setCocina] = useState<Cocina>("cualquiera");
  const [tiempo, setTiempo] = useState<Tiempo>("30");
  const [personas, setPersonas] = useState<number>(2);
  const [favoritas, setFavoritas] = useState<string[]>([]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const guardarFavorita = (receta: string) => {
    setFavoritas([...favoritas, receta]);
  };

  const analizar = async () => {
    if (modo === "foto" && !image) return;
    if (modo === "manual" && !ingredientes.trim()) return;

    setLoading(true);
    setError("");
    setRecetas("");

    try {
      const formData = new FormData();
      if (modo === "foto" && image) {
        formData.append("image", image);
      } else {
        formData.append("ingredientes", ingredientes);
      }
      formData.append("dieta", dieta);
      formData.append("cocina", cocina);
      formData.append("tiempo", tiempo);
      formData.append("personas", personas.toString());

      const res = await fetch("/api/analizar", { method: "POST", body: formData });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setRecetas(data.recetas);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col items-center py-12 px-4">

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-extrabold text-green-600 mb-2">🥦 nevera.ai</h1>
        <p className="text-gray-500 text-lg">Dinos qué tienes y te decimos qué cocinar</p>
      </div>

      {/* Selector foto/manual */}
      <div className="flex bg-white rounded-2xl shadow-sm p-1 mb-6 gap-1">
        <button onClick={() => setModo("foto")} className={`px-6 py-2 rounded-xl font-semibold transition ${modo === "foto" ? "bg-green-500 text-white shadow" : "text-gray-500 hover:text-green-600"}`}>
          📸 Foto
        </button>
        <button onClick={() => setModo("manual")} className={`px-6 py-2 rounded-xl font-semibold transition ${modo === "manual" ? "bg-green-500 text-white shadow" : "text-gray-500 hover:text-green-600"}`}>
          ✏️ Manual
        </button>
      </div>

      <div className="w-full max-w-lg space-y-4">

        {/* Card foto o manual */}
        <div className="bg-white rounded-3xl shadow-lg p-6">
          {modo === "foto" ? (
            <label className="block w-full cursor-pointer">
              <div className="border-2 border-dashed border-green-300 rounded-2xl p-8 text-center hover:border-green-500 transition">
                {preview ? (
                  <img src={preview} alt="Tu nevera" className="rounded-xl w-full object-cover max-h-64" />
                ) : (
                  <div>
                    <p className="text-4xl mb-2">📷</p>
                    <p className="text-gray-500">Click para subir foto de tu nevera</p>
                    <p className="text-gray-400 text-sm mt-1">JPG, PNG o WEBP</p>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </label>
          ) : (
            <div>
              <label className="block text-gray-600 font-semibold mb-2">¿Qué ingredientes tienes?</label>
              <textarea
                value={ingredientes}
                onChange={(e) => setIngredientes(e.target.value)}
                placeholder="Ej: huevos, tomate, cebolla, pollo, arroz..."
                className="w-full border-2 border-green-200 rounded-2xl p-4 text-gray-700 focus:outline-none focus:border-green-500 transition resize-none h-36"
              />
            </div>
          )}
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-3xl shadow-lg p-6 space-y-5">
          <h2 className="font-bold text-gray-700 text-lg">⚙️ Personaliza tus recetas</h2>

          {/* Dieta */}
          <div>
            <label className="block text-gray-600 font-semibold mb-2">🥗 Tipo de dieta</label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "normal", label: "Normal" },
                { value: "alta-proteina", label: "💪 Alta proteína" },
                { value: "baja-calorias", label: "🔥 Baja calorías" },
                { value: "vegetariano", label: "🥬 Vegetariano" },
                { value: "vegano", label: "🌱 Vegano" },
                { value: "sin-gluten", label: "🌾 Sin gluten" },
                { value: "keto", label: "🥑 Keto" },
              ].map((op) => (
                <button key={op.value} onClick={() => setDieta(op.value as Dieta)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition ${dieta === op.value ? "bg-green-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-green-100"}`}>
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cocina */}
          <div>
            <label className="block text-gray-600 font-semibold mb-2">🌍 Tipo de cocina</label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "cualquiera", label: "Cualquiera" },
                { value: "española", label: "🇪🇸 Española" },
                { value: "italiana", label: "🇮🇹 Italiana" },
                { value: "asiatica", label: "🥢 Asiática" },
                { value: "mexicana", label: "🌮 Mexicana" },
              ].map((op) => (
                <button key={op.value} onClick={() => setCocina(op.value as Cocina)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition ${cocina === op.value ? "bg-green-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-green-100"}`}>
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tiempo */}
          <div>
            <label className="block text-gray-600 font-semibold mb-2">⏱️ Tiempo máximo</label>
            <div className="flex gap-2">
              {[
                { value: "15", label: "⚡ 15 min" },
                { value: "30", label: "🕐 30 min" },
                { value: "60", label: "👨‍🍳 1 hora" },
              ].map((op) => (
                <button key={op.value} onClick={() => setTiempo(op.value as Tiempo)}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${tiempo === op.value ? "bg-green-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-green-100"}`}>
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          {/* Personas */}
          <div>
            <label className="block text-gray-600 font-semibold mb-2">👥 Personas: {personas}</label>
            <div className="flex items-center gap-4">
              <button onClick={() => setPersonas(Math.max(1, personas - 1))}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-green-100 text-xl font-bold transition">−</button>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${(personas / 8) * 100}%` }} />
              </div>
              <button onClick={() => setPersonas(Math.min(8, personas + 1))}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-green-100 text-xl font-bold transition">+</button>
            </div>
          </div>
        </div>

        {/* Botón generar */}
        <button
          onClick={analizar}
          disabled={(modo === "foto" && !image) || (modo === "manual" && !ingredientes.trim()) || loading}
          className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-4 rounded-2xl transition text-lg shadow-md"
        >
          {loading ? "🔍 Analizando tu nevera..." : "🍳 Generar recetas"}
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-600">
            <h2 className="font-bold mb-2">❌ Error:</h2>
            {error}
          </div>
        )}

        {/* Recetas */}
        {recetas && (
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-green-600">🍳 Tus recetas</h2>
              <button onClick={() => guardarFavorita(recetas)}
                className="bg-yellow-100 hover:bg-yellow-200 text-yellow-600 font-semibold px-4 py-2 rounded-xl transition text-sm">
                ⭐ Guardar
              </button>
            </div>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">{recetas}</div>
          </div>
        )}

        {/* Favoritas */}
        {favoritas.length > 0 && (
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-yellow-500 mb-4">⭐ Recetas guardadas</h2>
            {favoritas.map((f, i) => (
              <div key={i} className="border-b border-gray-100 py-4 text-gray-700 whitespace-pre-wrap leading-relaxed last:border-0">
                <p className="font-bold text-gray-400 text-sm mb-2">Receta {i + 1}</p>
                {f}
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}