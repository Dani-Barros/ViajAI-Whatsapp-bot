// bot.js
require("dotenv").config();
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const { OpenAI } = require("openai");
const XLSX = require("xlsx");

// Configuração do cliente WhatsApp
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true }
});

// Configuração OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Histórico de conversas (salvo em memória)
let conversations = {};

// Guardar IDs de mensagens já processadas
let processedMessages = new Set();

// Função para salvar lead em Excel
function salvarLead(numero, nome, interesse) {
    const filePath = "./leads.xlsx";
    let workbook;
    let worksheet;

    try {
        workbook = XLSX.readFile(filePath);
        worksheet = workbook.Sheets["Leads"];
    } catch (e) {
        workbook = XLSX.utils.book_new();
        worksheet = XLSX.utils.json_to_sheet([]);
        XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    }

    const dados = XLSX.utils.sheet_to_json(worksheet);
    dados.push({ Numero: numero, Nome: nome || "Não informado", Interesse: interesse });

    const novaPlanilha = XLSX.utils.json_to_sheet(dados);
    workbook.Sheets["Leads"] = novaPlanilha;
    XLSX.writeFile(workbook, filePath);
}

// Exibir QR code
client.on("qr", qr => {
    qrcode.generate(qr, { small: true });
});

// Quando conecta
client.on("ready", () => {
    console.log("✅ ViajAI conectado com sucesso!");
});

// Receber mensagens
client.on("message", async msg => {
    const user = msg.from;

    // Ignorar mensagens antigas (>10s) ou já processadas
    const messageTime = new Date(msg.timestamp * 1000).getTime(); // timestamp vem em segundos
    const now = Date.now();

    if (now - messageTime > 10000) {
        console.log("Mensagem antiga ignorada:", msg.body);
        return;
    }

    if (processedMessages.has(msg.id._serialized)) {
        console.log("Mensagem já processada, ignorando:", msg.body);
        return;
    }

    // Marcar mensagem como processada
    processedMessages.add(msg.id._serialized);

    // Se for novo cliente, iniciar conversa
    if (!conversations[user]) {
        conversations[user] = [];
        await client.sendMessage(user,
            "👋 Olá! Eu sou a *ViajAI*, sua assistente de viagens.\n\nEscolha uma opção:\n1️⃣ Pacotes de Viagem\n2️⃣ Passagens Aéreas\n3️⃣ Falar com Atendente"
        );
        return;
    }

    const texto = msg.body.trim();

    // Menu rápido
    if (texto === "1") {
        salvarLead(user, msg._data.notifyName, "Pacotes de Viagem");
        client.sendMessage(user, "🌴 Temos pacotes incríveis! Me diga o destino que você tem em mente.");
        return;
    }
    if (texto === "2") {
        salvarLead(user, msg._data.notifyName, "Passagens Aéreas");
        client.sendMessage(user, "✈️ Ótimo! Qual seria o destino e data da sua viagem?");
        return;
    }
    if (texto === "3") {
        salvarLead(user, msg._data.notifyName, "Atendimento humano");
        client.sendMessage(user, "📞 Um de nossos atendentes vai falar com você em breve.");
        return;
    }

    // Se não for menu → usa OpenAI mantendo contexto
    conversations[user].push({ role: "user", content: texto });

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "Você é a ViajAI, uma assistente simpática de agência de viagens." },
                ...conversations[user]
            ],
        });

        const resposta = completion.choices[0].message.content;
        conversations[user].push({ role: "assistant", content: resposta });

        client.sendMessage(user, resposta);
    } catch (err) {
        console.error("Erro na OpenAI:", err);
        client.sendMessage(user, "⚠️ Desculpe, tive um problema ao responder. Tente novamente.");
    }
});

// Inicializar
client.initialize();