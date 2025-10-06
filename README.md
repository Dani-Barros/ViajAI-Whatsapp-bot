# ViajAI-Whatsapp-bot
Integração do WhatsApp com o agente **Stackspot (ViajAI)** usando **Node.js** e **whatsapp-web.js**.

---

## 🚀 Sobre o projeto
O **ViajAI-Whatsapp-bot** é um chatbot que conecta usuários do WhatsApp ao agente de viagens criado na plataforma **Stackspot**.  
O usuário pode enviar mensagens pelo WhatsApp e receber respostas inteligentes processadas pelo agente.

---

## 🛠 Tecnologias utilizadas
- [Node.js](https://nodejs.org/)  
- [whatsapp-web.js](https://wwebjs.dev/)  
- [OpenAI](https://platform.openai.com/) (quando necessário)  
- [Stackspot](https://stackspot.com/)  
- [dotenv](https://www.npmjs.com/package/dotenv)  
- [xlsx](https://www.npmjs.com/package/xlsx) (opcional, para exportar dados)

---

## 📋 Pré-requisitos
Antes de começar, você vai precisar ter instalado na sua máquina:
- [Git](https://git-scm.com/)  
- [Node.js](https://nodejs.org/) (versão 18 ou superior recomendada)  
- Uma conta no [GitHub](https://github.com/)  
- Uma conta no [Stackspot](https://stackspot.com/)  
- Chaves de API:
  - `OPENAI_API_KEY` (para usar a API da OpenAI)  
  - `STACKSPOT_AGENT_ID` (ID do agente criado na Stackspot)  

---

## ⚙️ Configuração do ambiente
1. Clone o repositório:

```bash
git clone https://github.com/Dani-Barros/ViajAI-Whatsapp-bot.git
cd ViajAI-Whatsapp-bot
