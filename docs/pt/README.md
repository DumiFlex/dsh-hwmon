<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">Carga de GPU, CPU e memória ao vivo dentro do <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>,<br>para GPUs NVIDIA, AMD e Intel.</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <b>Português</b></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="versão no npm"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="status da CI"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="licença MIT"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="A visão completa na barra lateral direita, com uma GPU NVIDIA, uma AMD e uma Intel, a CPU e a memória">
</picture>
<p align="center"><sub>As imagens mostram leituras simuladas na interface real do dsh (em inglês).</sub></p>

## Instalação

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

Recarregue a aba do navegador. Não há nada para configurar.

Para remover, execute o mesmo comando com `remove` no lugar de `add`.

## O que você ganha

**No cabeçalho da sessão:** CPU, GPU e VRAM num relance.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**A um clique:** os detalhes se abrem logo abaixo. **Visão completa** abre tudo na barra lateral direita, ao lado do chat. Você também pode abri-la ali pelo menu +.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="Os detalhes se abrem abaixo do cabeçalho e o chat continua visível">

- Todas as GPUs da máquina, mesmo de marcas diferentes, cada uma com um gráfico de carga de dois minutos, memória, temperatura, potência, ventoinha e frequência
- Carga da CPU, total e por núcleo, e memória em uso
- Apelidos: clique no nome de uma GPU para mudá-lo
- Acompanha o tema claro e escuro do dsh e seus oito idiomas
- `n/d` com o motivo quando um valor não pode ser lido, nunca um zero inventado
- Sem dependências em execução e sem permissão de administrador

## Do seu jeito

**Configurações → Hardware** muda a aparência, com prévia ao vivo.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="A página Hardware nas configurações, com prévia, posição, cores e estilo do indicador">

- **Posição:** o cabeçalho, o painel da sessão do dsh, ambos ou nenhum lugar
- **Clique:** abre a janela pop-up ou vai direto para a barra lateral
- **Cores:** três combinações, a cor de destaque do seu tema ou duas cores suas, com um aviso se alguma for difícil de ver
- **Indicador:** barras, só números ou minigráficos, e o que ele mostra entre CPU, GPU, VRAM, RAM, temperatura e potência, e para quais GPUs
- **Cartões:** compactos, com ou sem gráficos, detalhes e núcleos da CPU

No painel da sessão, cada item tem a própria linha:

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="Barras de CPU, GPU e VRAM no painel da sessão">

As configurações ficam no seu navegador. Um dsh mais antigo, sem painel da sessão ou barra lateral direita, deixa de fora o que depende deles e mostra a visão completa em uma aba.

Funciona junto com o [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style). Esse plug-in esconde o lado direito do cabeçalho até o ponteiro estar sobre o chat. Para manter o indicador à vista, mova-o para o painel da sessão.

Com o [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots) (mais novo que a 1.2.1), seus mascotes suam quando uma GPU ou a CPU esquenta e avisam quando a memória está quase cheia. Eles acompanham as leituras enquanto o indicador ou a visão completa está na página. Também ganham um boné com hélice, um cooler e um pente de RAM para petiscar. Se não quiser isso, desative nas configurações dos mascotes, na aba Mascotes.

## O que pode ser lido e onde

| | Carga | Memória | Temperatura | Potência | Ventoinha | Frequência |
|---|---|---|---|---|---|---|
| **NVIDIA**, Linux e Windows | sim | sim | sim | watts | % | sim |
| **AMD**, Linux | sim | sim | sim | watts | sim | sim |
| **AMD**, Windows | sim | sim | sim¹ | % do limite¹ | rpm¹ | não |
| **Intel**, Linux | programas próprios² | programas próprios² | sim¹ | watts¹ | rpm¹ | sim |
| **Intel**, Windows | sim | sim | sim¹ | % do limite¹ | rpm¹ | não |
| **Apple e outras GPUs de Mac** | sim | sim | não | não | não | não |

¹ Se o driver informar. GPUs integradas muitas vezes não informam.<br>
² O Linux só mostra o uso de GPU de um programa ao usuário que o executa. Por isso, inclui os programas do mesmo usuário que o dsh, ou todos se o dsh rodar como root.

A temperatura da CPU só está disponível no Linux.

> [!NOTE]
> Testado em hardware real com uma GPU NVIDIA no Windows 11, incluindo o leitor do Windows que serve para qualquer marca, com o dsh 0.3.0-rc.4. A interface também foi testada no dsh 0.2.0-rc.1. Os leitores de AMD, Intel, Linux e macOS foram testados com dados de exemplo. Se você tem uma máquina assim, um [relato](https://github.com/DumiFlex/dsh-hwmon/issues) do que funciona ou não é muito bem-vindo.

<details>
<summary><b>De onde vêm os números</b></summary>

| Fonte | Usada para |
|---|---|
| `nvidia-smi`, instalado com o driver | NVIDIA no Linux e no Windows |
| `/sys/class/drm` e seus sensores `hwmon` | AMD e Intel no Linux |
| `/proc/<pid>/fdinfo` | carga e memória da Intel no Linux |
| Contadores de desempenho do Windows e `D3DKMT`, como no Gerenciador de Tarefas | qualquer GPU no Windows que o `nvidia-smi` não cubra |
| `ioreg` | macOS |

O `nvidia-smi` e o leitor do Windows (um processo do PowerShell) só rodam enquanto uma página do dsh está aberta, e param cerca de dez segundos depois que a última é fechada.
</details>

## Atrás de um nome de domínio

Você só precisa disso se abrir o dsh por um nome de domínio, por exemplo atrás de um proxy reverso. No `cordis.patch.yml` do perfil:

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

A rota de dados é somente leitura e responde apenas a `localhost`, a endereços IP e aos nomes listados aqui, o que impede que outros sites a leiam.

## Desenvolvimento

Requer Node 22.18 ou mais recente.

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # prévia em http://localhost:5177, recarrega ao salvar
npm run check    # build, verificação de tipos e testes
```

A prévia não precisa do dsh. O menu alterna entre máquinas simuladas, estados de erro e `this-pc`, o seu hardware real.

Para testar um build no próprio dsh, execute `npm pack` e adicione o arquivo gerado: `npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`.

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) explica como uma mudança entra, e [docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md) como uma versão é lançada (ambos em inglês).

## Créditos

Inspirado no [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals) de Johannes Tebbert. O dsh-hwmon é uma implementação separada.

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
