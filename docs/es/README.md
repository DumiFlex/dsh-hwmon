<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">Carga de GPU, CPU y memoria en directo dentro de <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>,<br>para GPU de NVIDIA, AMD e Intel.</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <b>Español</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="versión de npm"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="estado de CI"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="licencia MIT"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="La vista completa en la barra lateral derecha, con una GPU de NVIDIA, una de AMD y una de Intel, la CPU y la memoria">
</picture>
<p align="center"><sub>Las capturas muestran lecturas simuladas en la interfaz real de dsh (en inglés).</sub></p>

## Instalación

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

Vuelva a cargar la pestaña del navegador. No hay nada que configurar.

Para quitarlo, ejecute el mismo comando con `remove` en lugar de `add`.

## Qué ofrece

**En el encabezado de la sesión:** CPU, GPU y VRAM de un vistazo.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**A un clic:** los detalles se abren justo debajo. **Vista completa** los abre en la barra lateral derecha, junto al chat. También puede abrirla allí desde el menú +.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="Los detalles se abren bajo el encabezado y el chat sigue visible">

- Todas las GPU del equipo, aunque sean de marcas distintas, cada una con un gráfico de carga de dos minutos, memoria, temperatura, potencia, ventilador y frecuencia
- Carga de la CPU, total y por núcleo, y memoria en uso
- Nombres propios: haga clic en el nombre de una GPU para cambiarlo
- Sigue el tema claro y oscuro de dsh y sus ocho idiomas
- `n/d` con el motivo cuando un valor no se puede leer, nunca un cero inventado
- Sin dependencias en ejecución ni permisos de administrador

## A su gusto

En **Configuración → Hardware** se cambia su aspecto, con vista previa en directo.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="La página Hardware de la configuración, con vista previa, posición, colores y estilo del indicador">

- **Posición:** el encabezado, el panel de la sesión de dsh, ambos o ningún sitio
- **Clic:** abre la ventana emergente o directamente la barra lateral
- **Colores:** tres combinaciones, el color de énfasis de su tema o dos colores propios, con un aviso si alguno se ve mal
- **Indicador:** barras, solo números o minigráficos, y qué muestra de CPU, GPU, VRAM, RAM, temperatura y potencia, y para qué GPU
- **Tarjetas:** compactas, con o sin gráficos, detalles y núcleos de la CPU

En el panel de la sesión, cada elemento tiene su propia línea:

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="Barras de CPU, GPU y VRAM en el panel de la sesión">

Los ajustes se guardan en su navegador. Un dsh más antiguo, sin panel de la sesión o sin barra lateral derecha, omite lo que los necesita y muestra la vista completa en una pestaña.

Funciona junto con [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style). Ese complemento oculta la parte derecha del encabezado hasta que el puntero está sobre el chat. Para tener el indicador siempre a la vista, muévalo al panel de la sesión.

Con [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots) (posterior a 1.2.1), sus mascotas sudan cuando una GPU o la CPU se calienta y avisan cuando la memoria está casi llena. Leen los datos mientras el indicador o la vista completa está en la página. También reciben una gorra con hélice, un ventilador y un módulo de RAM para picar. Si no lo quiere, desactívelo en los ajustes de las mascotas, en la pestaña Mascotas.

## Qué se puede leer y dónde

| | Carga | Memoria | Temperatura | Potencia | Ventilador | Frecuencia |
|---|---|---|---|---|---|---|
| **NVIDIA**, Linux y Windows | sí | sí | sí | vatios | % | sí |
| **AMD**, Linux | sí | sí | sí | vatios | sí | sí |
| **AMD**, Windows | sí | sí | sí¹ | % del límite¹ | rpm¹ | no |
| **Intel**, Linux | programas propios² | programas propios² | sí¹ | vatios¹ | rpm¹ | sí |
| **Intel**, Windows | sí | sí | sí¹ | % del límite¹ | rpm¹ | no |
| **Apple y otras GPU de Mac** | sí | sí | no | no | no | no |

¹ Si el controlador lo indica. Las GPU integradas a menudo no lo hacen.<br>
² Linux solo muestra el uso de GPU de un programa al usuario que lo ejecuta. Por eso incluye los programas del mismo usuario que dsh, o todos si dsh se ejecuta como root.

La temperatura de la CPU solo está disponible en Linux.

> [!NOTE]
> Probado en hardware real con una GPU de NVIDIA en Windows 11, incluido el lector de Windows que sirve para cualquier marca, con dsh 0.3.0-rc.4. La interfaz también está probada en dsh 0.2.0-rc.1. Los lectores de AMD, Intel, Linux y macOS están probados con datos de ejemplo. Si tiene un equipo así, se agradece mucho un [informe](https://github.com/DumiFlex/dsh-hwmon/issues) sobre lo que funciona y lo que no.

<details>
<summary><b>De dónde salen los números</b></summary>

| Fuente | Se usa para |
|---|---|
| `nvidia-smi`, instalado con el controlador | NVIDIA en Linux y Windows |
| `/sys/class/drm` y sus sensores `hwmon` | AMD e Intel en Linux |
| `/proc/<pid>/fdinfo` | carga y memoria de Intel en Linux |
| Contadores de rendimiento de Windows y `D3DKMT`, como en el Administrador de tareas | cualquier GPU en Windows que `nvidia-smi` no cubra |
| `ioreg` | macOS |

`nvidia-smi` y el lector de Windows (un proceso de PowerShell) solo funcionan mientras hay una página de dsh abierta, y se detienen unos diez segundos después de cerrar la última.
</details>

## Detrás de un nombre de dominio

Solo lo necesita si abre dsh mediante un nombre de dominio, por ejemplo detrás de un proxy inverso. En el `cordis.patch.yml` del perfil:

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

La ruta de datos es de solo lectura y responde únicamente a `localhost`, a direcciones IP y a los nombres indicados aquí, lo que impide que otros sitios web la lean.

## Desarrollo

Requiere Node 22.18 o posterior.

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # vista previa en http://localhost:5177, se recarga al guardar
npm run check    # compilación, comprobación de tipos y pruebas
```

La vista previa no necesita dsh. Su menú cambia entre equipos simulados, estados de error y `this-pc`, su hardware real.

Para probar una compilación en el propio dsh, ejecute `npm pack` y añada el archivo resultante: `npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`.

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) explica cómo se incorpora un cambio y [docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md) cómo se publica una versión (ambos en inglés).

## Créditos

Inspirado en [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals) de Johannes Tebbert. dsh-hwmon es una implementación independiente.

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
