# Pulso

Diario de entrenamiento en español con rutina torso/pierna de cinco días, cambios de calendario, registro de series y RIR, estimación de repeticiones, seguimiento del peso corporal y exportación CSV y JSON.

## Probar en local

Abre index.html en un navegador con app.js en la misma carpeta. También puedes ejecutar `python -m http.server 8000` desde esa carpeta y entrar en http://localhost:8000. No hace falta instalar dependencias.

## Publicar con GitHub Pages

1. Crea un repositorio vacío en GitHub, por ejemplo pulso.
2. En la raíz del repositorio sube index.html, app.js y README.md. Confirma los cambios en main.
3. En Settings → Pages, selecciona Deploy from a branch. Elige main y / (root) y pulsa Save.
4. Abre la dirección que aparece en Pages cuando termine el despliegue.

[Documentación de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Datos y privacidad

La app guarda los registros en localStorage bajo la clave pulso1. El almacenamiento depende del navegador, el perfil y el origen web. La copia de GitHub Pages no tendrá acceso a los registros de la dirección anterior. Antes de cambiar, usa Exportar en la dirección anterior y conserva la copia JSON en privado. Esta versión permite exportar y carece de importación automática.

El código incluye la rutina base y no contiene registros personales. Si publicas el repositorio, la rutina será visible. Evita subir archivos exportados. GitHub Pages no conserva el acceso privado mediante ChatGPT de la versión alojada originalmente.

## Archivos

- index.html contiene la interfaz y los estilos.
- app.js contiene la rutina, el cálculo de las series, el calendario, el historial y la exportación.
