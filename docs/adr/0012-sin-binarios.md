# ADR-0012: Sin binarios de usuario; todo lo estático desde Hosting

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto

El autor pidió no almacenar imágenes ni otros binarios y usar Firebase Hosting para todos los recursos de la aplicación. El original pesaba varios MB en `static/`: 12 TTF, un GIF de 278 KB, logos con raster incrustado y capturas.

## Decisión

- **Nada que suban los usuarios.** No hay fotos de perfil (se muestran iniciales) ni subida de archivos. Los servicios son texto (workspace JSON y código) en Firestore.
- **Logotipo y favicon:** SVG vectorial puro, con trazados de 2019, unos 1,3 KB.
- **Ilustraciones:** ninguna imagen. La figura de la portada son bloques dibujados con HTML y CSS, y el estado vacío usa el motivo del logo.
- **Íconos** en SVG dentro del código (`Glyphs.tsx`), del set hecho a mano para Tabica más los propios del editor.
- **Indicador de carga en CSS**, en lugar del GIF.
- **Fuente:** Roboto variable en woff2 (`@fontsource-variable/roboto`, OFL 1.1). Va empaquetada en `/assets` con caché inmutable, y el navegador solo descarga el subconjunto latino (43 KB) gracias a `unicode-range`.
- **Recursos de Blockly** (`public/blockly-media/`, 31 KB): sprites e íconos SVG, cursores y dos PNG de comillas que usa el bloque de texto. Se excluyen los MP3, porque los sonidos están desactivados.

## Consecuencias

- La aplicación completa es un despliegue estático de Hosting; Firestore guarda solo texto.
- No hace falta Cloud Storage, que además exige Blaze para los buckets nuevos.
