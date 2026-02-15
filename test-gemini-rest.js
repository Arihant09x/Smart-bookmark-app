const https = require('https');

const apiKey = process.env.GEMINI_API_KEY || process.argv[2];

if (!apiKey) {
    console.error("Please provide GEMINI_API_KEY");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.error) {
                console.error("API Error:", json.error.message);
            } else {
                console.log("Available Models for generateContent:");
                const models = json.models || [];
                models.forEach(m => {
                    // Only show models that support validation
                    if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                        console.log(`- ${m.name}`);
                    }
                });

                if (models.length === 0) {
                    console.log("No models found. Check if your API Key has access to Generative Language API.");
                }
            }
        } catch (e) {
            console.error("Error parsing response:", e.message);
            console.log("Raw Recieved:", data);
        }
    });

}).on('error', (err) => {
    console.error("Network Error:", err.message);
});
