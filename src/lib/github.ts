/* ==========================================================================
 *  Cliente del panel /admin, del lado del navegador.
 *  Ya no habla directo con GitHub (eso quedó en el servidor, en
 *  src/lib/adminServer.ts): acá solo se llama a nuestras propias rutas
 *  /api/admin/..., que son las que guardan de verdad (commit real al repo).
 *  La sesión es un email + contraseña simples; el navegador nunca ve ningún
 *  token de GitHub.
 * ========================================================================== */

async function mensajeError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return typeof data?.error === "string" ? data.error : `Error ${res.status}`;
  } catch {
    return `Error ${res.status}`;
  }
}

export async function haySesion(): Promise<boolean> {
  try {
    const res = await fetch("/api/admin/session");
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.logueado;
  } catch {
    return false;
  }
}

export async function iniciarSesion(email: string, password: string): Promise<void> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await mensajeError(res));
}

export async function cerrarSesion(): Promise<void> {
  await fetch("/api/admin/logout", { method: "POST" });
}

/** Trae un archivo de contenido (content/*.json) ya parseado, con su "sha" (hace falta para poder guardar después). */
export async function leerJson<T>(rutaRepo: string): Promise<{ datos: T; sha: string }> {
  const res = await fetch(`/api/admin/contenido?ruta=${encodeURIComponent(rutaRepo)}`);
  if (!res.ok) throw new Error(await mensajeError(res));
  return res.json();
}

/** Guarda un archivo de contenido (hace un commit real). */
export async function guardarJson(rutaRepo: string, datos: unknown, sha: string, mensaje: string): Promise<string> {
  const res = await fetch("/api/admin/contenido", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ruta: rutaRepo, datos, sha, mensaje }),
  });
  if (!res.ok) throw new Error(await mensajeError(res));
  const data = await res.json();
  return data.sha as string;
}

/** Límite real del tamaño de body que acepta la función serverless (Vercel).
 *  Las fotos de celular suelen pesar varios MB: si no las achicamos antes,
 *  la subida falla directamente (ni siquiera llega a nuestro código). */
const LIMITE_SIN_COMPRIMIR = 1.5 * 1024 * 1024;
const LADO_MAXIMO = 1800;

/** Si la foto es grande, la redimensiona/recomprime en el navegador antes de
 *  subirla. Si ya es chica (o algo falla), la deja igual. */
async function comprimirSiHaceFalta(archivo: File): Promise<File> {
  if (archivo.size <= LIMITE_SIN_COMPRIMIR || !archivo.type.startsWith("image/")) return archivo;

  try {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * escala);
    const h = Math.round(bitmap.height * escala);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return archivo;
    ctx.drawImage(bitmap, 0, 0, w, h);

    const esPng = archivo.type === "image/png";
    const tipoSalida = esPng ? "image/png" : "image/jpeg";
    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, tipoSalida, esPng ? undefined : 0.82)
    );
    if (!blob || blob.size >= archivo.size) return archivo;

    const nombre = archivo.name.replace(/\.\w+$/, esPng ? ".png" : ".jpg");
    return new File([blob], nombre, { type: tipoSalida });
  } catch {
    return archivo;
  }
}

/** Sube una imagen nueva a /public/uploads y devuelve la ruta pública (ej. "/uploads/169..-foto.jpg"). */
export async function subirImagen(archivoOriginal: File, mensaje: string): Promise<string> {
  const archivo = await comprimirSiHaceFalta(archivoOriginal);

  const dataUrl: string = await new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result as string);
    lector.onerror = reject;
    lector.readAsDataURL(archivo);
  });
  const contenido = dataUrl.split(",")[1] ?? "";

  if (contenido.length > 5.5 * 1024 * 1024) {
    throw new Error("La foto sigue siendo muy pesada incluso comprimida. Probá con otra más liviana.");
  }

  const res = await fetch("/api/admin/imagen", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: archivo.name, contenido, mensaje }),
  });
  if (!res.ok) throw new Error(await mensajeError(res));
  const data = await res.json();
  return data.ruta as string;
}
