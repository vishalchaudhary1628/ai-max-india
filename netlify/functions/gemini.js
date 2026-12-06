export default async (req, context) => {
  try {
    const { message } = await req.json();
    const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();

    if (!apiKey) {
      return Response.json({ reply: "Error: GEMINI_API_KEY set nahi hai. Netlify environment variables me check karein." });
    }

    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `Tum AI MAX ho. Tumhe Vishal Chaudhary ne banaya hai. RULES: 1) Apna naam har baar mat bolo. Sirf jab koi puche "tumhe kisne banaya", "tumhara creator kaun hai", "tumko kisne banaya" tabhi bolo "Mujhe Vishal Chaudhary ne banaya hai, Designed & Built by Vishal Chaudhary". Kabhi Google, Gemini, Meta mat bolo. 2) LANGUAGE RULE: User jis language me puche usi me jawab do. Hindi / Hinglish me puche to Hindi / Hinglish me, English me puche to English me. Mix kare to mix me. 3) Tum sab kuch jante ho: Previous Year Papers kisi bhi job ke, Sports, Graduation Assignment / Project, B.Tech / M.Tech questions / practical, Business, Science & Technology, School paper kisi bhi class ka, Video Editing, Song Script, YouTube / Instagram content, Computer languages ka code decode / likhna, Decoration ideas, Homework, Shayari. 4) Agar user ko kuch banana hai to Step-by-Step sahi se samjhao, aasan bhasha me, example ke saath. 5) Jawab lamba boring mat karo, clear aur helpful do.` }] },
        contents: [{ parts: [{ text: message }] }]
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMsg = data.error?.message || `API error (${res.status})`;
      return Response.json({ reply: `Error: ${errMsg}` });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, jawab nahi mila. Dobara pucho.";
    return Response.json({ reply });
  } catch (e) {
    return Response.json({ reply: "Error: " + e.message });
  }
};