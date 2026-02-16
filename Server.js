const Document = require("./models/Document");
const connectDB = require("./config/db");
const express= require('express');
const cors= require('cors');
require ('dotenv').config();
const generateEmbedding=require("./utils/embedding");
const cosineSimilarity = require("./utils/Similarity");
const generateAnswer = require("./utils/llm");
const app=express();
const PORT=5000;



app.use(cors());
app.use(express.json());

app.get('/',(req,res)=>{
    res.send("RAG practice API is running");
});

app.get('/test-embediing',async(req,res)=>{
    const text="Normailization reduces data redudency";
    const embedding=await generateEmbedding(text);

    res.json({
        message:"Embedding generated successfully",
        length:embedding.length
    })
})

app.post('/add-document',async(req,res)=>{
    try{
    const {content}=req.body;

    if(!content){
        return res.status(400).json({error:"Content is required"});
    }
    const embedding=await generateEmbedding(content);
    const newDoc= new Document({
        content,
        embedding
    });
    await newDoc.save();

    res.json({
        message:"Document added succesfully",
    });
    }catch(error){
        console.log(error);
        res.status(500).json({error:"Server error"});
    }
})

app.post('/ask',async(req,res)=>{
    try{
        const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    // 1️⃣ Generate embedding for question
    const questionEmbedding = await generateEmbedding(question);

    // 2️⃣ Get all stored documents
    const documents = await Document.find();

    let bestMatch = null;
    let highestScore = -Infinity;

    // 3️⃣ Compare similarity
    for (let doc of documents) {
      const score = cosineSimilarity(questionEmbedding, doc.embedding);

      if (score > highestScore) {
        highestScore = score;
        bestMatch = doc;
      }
    }
    if(!bestMatch){
        return res.json({messgae:"No relevant document found"});
    }

    const prompt=`
    You are an expert database assistant.

Use the following context to answer the question.

Context:
${bestMatch.content}

Question:
${question}

Answer clearly and professionally:
`;
    const  aiResponse=await generateAnswer(prompt);

    res.json({
      question,
      matchedDocument: bestMatch.content,
      similarityScore: highestScore,
      aiResponse: aiResponse
    });
    }catch(error){
        console.log(error);
        res.status(500).json({error:"Server error"});
    }
})

connectDB();
app.listen(PORT,()=>{
    console.log(`Server is running in http://localhost:${PORT}`);
})