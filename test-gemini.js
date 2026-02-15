const { GoogleGenerativeAI } = require("@google/generative-ai");

// Access API key from env var or args
const apiKey = process.env.GEMINI_API_KEY || process.argv[2];

if (!apiKey) {
    console.error("Please provide GEMINI_API_KEY env var or as argument");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        // For now, we cant list directly via SDK in a simple way without looking up docs on ModelService, 
        // but we can try typically available models or use a REST call if SDK fails.
        // Actually, SDK has getGenerativeModel, but listing might be restricted.
        // Let's try to just generate content with 'gemini-pro' as a baseline test.

        console.log("Testing gemini-pro...");
        const modelPro = genAI.getGenerativeModel({ model: "gemini-pro" });
        const resultPro = await modelPro.generateContent("Hello");
        console.log("gemini-pro works:", resultPro.response.text());

        console.log("Testing gemini-1.5-flash...");
        const modelFlash = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const resultFlash = await modelFlash.generateContent("Hello");
        console.log("gemini-1.5-flash works:", resultFlash.response.text());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

listModels();
