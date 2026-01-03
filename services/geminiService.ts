import { GoogleGenAI } from "@google/genai";
import { SearchResult, SearchParams } from "../types";

export const searchJobs = async (params: SearchParams): Promise<SearchResult> => {
  const { keywords, location, daysBack } = params;

  try {
    // Initialize the client inside the function to avoid runtime crashes on page load
    // if the environment variable is missing or process is undefined in the browser initially.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("La API Key no está configurada. Verifica las variables de entorno en Vercel.");
    }
    
    const ai = new GoogleGenAI({ apiKey: apiKey });

    // Construct a more powerful prompt acting as a Senior Headhunter
    const prompt = `
      ROL: Eres un Headhunter Senior de Educación en Chile, experto en encontrar talento directivo y de coordinación.
      
      MISIÓN: Realizar una búsqueda profunda y exhaustiva de ofertas laborales activas. No te conformes con los primeros resultados.

      ESTRATEGIA DE BÚSQUEDA AVANZADA:
      1. TÉRMINOS AMPLIFICADOS: Busca "${keywords}" pero expande inteligentemente la búsqueda incluyendo sinónimos jerárquicos.
         - Ejemplo: Si busca "Director", incluye "Rector", "Vicerrector", "Director de Ciclo", "Director de Sección".
         - Ejemplo: Si busca "Coordinador", incluye "Jefe de UTP", "Jefe de Departamento", "Líder de Área", "Coordinador Académico".
      2. UBICACIÓN: ${location}. Prioriza resultados geográficamente exactos.
      3. ANTIGÜEDAD: Estrictamente ofertas de los últimos ${daysBack} días.

      FUENTES A RASTREAR (vía Google Search):
      - Portales de empleo: LinkedIn, Trabajando.com, Laborum, Indeed, Computrabajo.
      - Sitios directos: Webs de colegios (Red SIP, Belén Educa, Cognita, colegios particulares), diarios electrónicos.

      FORMATO DE SALIDA (Markdown Estricto para visualización):
      - **NUMERACIÓN**: Enumera secuencialmente (1., 2., 3...).
      - **SEPARACIÓN VISUAL**: Debes insertar DOS saltos de línea y una línea horizontal (---) entre cada oferta.
      
      ESTRUCTURA OBLIGATORIA POR AVISO:
      
      ### [N°]. [Título del Cargo]
      
      - **Institución**: [Nombre del colegio o institución]
      - **Ubicación**: [Comuna/Ciudad]
      - **Fecha**: [Fecha de publicación o antigüedad estimada]
      - **Resumen**: [Descripción ejecutiva de la oportunidad]
      - **Enlace al aviso**: [URL directa y válida]

      \n\n---\n\n
      
      (Siguiente oferta...)

      FILTROS DE CALIDAD:
      - Descarta diplomados, magísteres o publicidad. SOLO OFERTAS DE EMPLEO.
      - Si hay duplicados, presenta solo la mejor fuente.
      - Tu objetivo es la exhaustividad: intenta encontrar al menos 5-10 ofertas relevantes si existen.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0, // Set to 0 to ensure consistency across requests
      },
    });

    const text = response.text || "No se encontraron ofertas que coincidan con los criterios. Intenta ampliar el rango de búsqueda o usar términos más generales.";
    
    // Extract grounding chunks correctly based on the SDK structure
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      text,
      sources,
    };
  } catch (error) {
    console.error("Error fetching jobs from Gemini:", error);
    // Return a user-friendly error message
    throw new Error(
      error instanceof Error 
        ? error.message 
        : "Hubo un error al buscar las ofertas. Por favor, verifica tu conexión o intenta más tarde."
    );
  }
};