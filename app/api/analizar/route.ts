import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image") as File;
    const ingredientes = formData.get("ingredientes") as string;
    const dieta = formData.get("dieta") as string;
    const cocina = formData.get("cocina") as string;
    const tiempo = formData.get("tiempo") as string;
    const personas = formData.get("personas") as string;

    const filtros = `
- Dieta: ${dieta}
- Tipo de cocina: ${cocina === "cualquiera" ? "cualquiera" : cocina}
- Tiempo máximo de cocina: ${tiempo} minutos
- Número de personas: ${personas}
    `;

    let content: any[];

    if (image) {
      const bytes = await image.arrayBuffer();
      const base64 = Buffer.from(bytes).toString("base64");
      const mediaType = image.type as "image/jpeg" | "image/png" | "image/webp";
      content = [
        { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
        { type: "text", text: `Analiza esta foto de nevera. Lista los ingredientes que ves y sugiere 3 recetas detalladas con estos requisitos:\n${filtros}\nPara cada receta incluye: nombre, calorías aproximadas, tiempo de preparación, ingredientes con cantidades para ${personas} personas y pasos detallados. También añade una lista de la compra con lo que falta. Responde en español.` },
      ];
    } else {
      content = [
        { type: "text", text: `Tengo estos ingredientes: ${ingredientes}. Sugiere 3 recetas detalladas con estos requisitos:\n${filtros}\nPara cada receta incluye: nombre, calorías aproximadas, tiempo de preparación, ingredientes con cantidades para ${personas} personas y pasos detallados. También añade una lista de la compra con lo que falta. Responde en español.` },
      ];
    }

    const message = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 2048,
      messages: [{ role: "user", content }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    return NextResponse.json({ recetas: text });

  } catch (error: any) {
    console.error("Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}