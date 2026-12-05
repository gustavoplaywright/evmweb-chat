# EvmWeb — Sitio Web Multipágina Estático

Web multipágina estática, Mobile First y de carga ultrarrápida para promocionar servicios de desarrollo web y automatización con IA y n8n.

## Guía rápida de personalización

1. **Identidad de marca**: El nombre EvmWeb y su logo están aplicados en todas las páginas. El archivo del logo está en `assets/brand-evmweb.png`.
2. **Número de WhatsApp y correo**: Edita `window.SITE_CONFIG` al inicio de `js/main.js`.
3. **Redes sociales y demos**: Actualiza las URLs de GitHub, LinkedIn, Instagram y los enlaces `"Ver Demo en Vivo"` en `index.html` y `proyectos.html`.
4. **Conectar formulario a Formspree**: Crea un formulario en Formspree y configura el correo receptor `gustavo.morales@live.com.ar`. Copia el endpoint generado (por ejemplo, `https://formspree.io/f/xxxxxxxx`) en `formspreeEndpoint` dentro de `window.SITE_CONFIG` en `js/main.js`. Mientras el endpoint esté vacío, el sitio avisará que el formulario no está conectado y conservará los datos ingresados.

## Despliegue en GitHub Pages

1. Sube todos los archivos a un repositorio en GitHub.
2. Ve a **Settings > Pages**.
3. Selecciona la rama `main` y la carpeta `/ (root)` y guarda.
