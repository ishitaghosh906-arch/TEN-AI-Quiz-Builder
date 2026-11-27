const { ask } = require("../utils/gemini");

async function main() {
    const result = await ask(
        "Reply only with: Gemini connection successful."
    );

    console.log(result);
}

main().catch(error => {
    console.error("Gemini test failed:", error.message);
});