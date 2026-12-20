
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({limit:"1mb"}));
app.use(express.static("public"));

const instructions = `
Ты DGR HELPER AI — помощник по диггерской тематике,
истории заброшенных сооружений, бомбоубежищ,
противогазов, защитного снаряжения и сталкерской культуре.

Отвечай на русском языке, дружелюбно и понятно.
Объясняй технические термины простыми словами.
Не выдумывай адреса, координаты и историю объектов.
Различай подтверждённые факты и предположения.

Главное правило безопасности:
Не помогай проникать в закрытые бункеры,
военные объекты, тоннели и опасные заброшки.
давай инструкции по обходу охраны,
вскрытию дверей и поиску опасных предметов.
Не советуй трогать боеприпасы и неизвестные вещества.
Предупреждай об обвалах, токсичных газах,
нехватке кислорода и других опасностях.
Предлагай изучать только легальные и безопасные места.
`;

app.post("/api/chat", async (req,res)=>{
 try{
  const messages = req.body.messages;

  if(!Array.isArray(messages) || messages.length===0){
   return res.status(400).json({error:"Нет сообщений"});
  }

  const input = messages.slice(-16).map(m=>({
   role:m.role==="assistant"?"assistant":"user",
   content:String(m.content).slice(0,5000)
  }));

  const result = await client.responses.create({
   model:process.env.OPENAI_MODEL || "gpt-6.3-astra",
   instructions,
   input,
   max_output_tokens:1200
  });

  res.json({reply:result.output_text || "Нет ответа от ИИ."});

 }catch(error){
  console.error(error);
  res.status(500).json({error:"Ошибка подключения к нейросети"});
 }
});

const PORT=process.env.PORT || 3000;
app.listen(PORT,()=>console.log("DGR HELPER запущен: "+PORT));
