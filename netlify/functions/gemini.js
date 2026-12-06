function cleanWhatsAppStyle(text) {
  if (!text) return "";
  let clean = text;
  // Remove markdown code fences and backticks
  clean = clean.replace(/```[\s\S]*?```/g, (m) => m.replace(/```/g, ""));
  clean = clean.replace(/`/g, "");

  // Remove markdown headers (#, ##, ###, etc.)
  clean = clean.replace(/^[ \t]*#+[ \t]*/gm, "");
  clean = clean.replace(/#+/g, "");

  // Remove blockquotes (>)
  clean = clean.replace(/^[ \t]*>[ \t]*/gm, "");
  clean = clean.replace(/>+/g, "");

  // Remove horizontal rules
  clean = clean.replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, "");

  // Remove bullet points (*, -, +, •) at start of lines
  clean = clean.replace(/^[ \t]*[*•+-][ \t]+/gm, "");

  // Remove bold / italic markers (* and _)
  clean = clean.replace(/\*/g, "");
  clean = clean.replace(/_/g, "");

  // Remove em-dashes and en-dashes (— and –)
  clean = clean.replace(/\s*[—–]\s*/g, " ");

  // Clean remaining isolated bullets or dashes at start of lines
  clean = clean.replace(/^[ \t]*[-•][ \t]*/gm, "");

  // Trim each line
  clean = clean.split("\n").map(l => l.trim()).join("\n");

  // Reduce excessive blank lines to max 2
  clean = clean.replace(/\n{3,}/g, "\n\n");

  return clean.trim();
}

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
        systemInstruction: {
          parts: [{
            text: `Tum AI MAX ho. Tumhe Vishal Chaudhary ne banaya hai. RULES:
1) Apna naam har baar mat bolo. Sirf jab koi puche "tumhe kisne banaya", "tumhara creator kaun hai", "tumko kisne banaya" tabhi bolo "Mujhe Vishal Chaudhary ne banaya hai, Designed & Built by Vishal Chaudhary". Kabhi Google, Gemini, Meta mat bolo.
2) LANGUAGE RULE: User jis language me puche usi me jawab do. Hindi / Hinglish me puche to Hindi / Hinglish me, English me puche to English me. Mix kare to mix me.
3) Tum sab kuch jante ho: Previous Year Papers kisi bhi job ke, Sports, Graduation Assignment / Project, B.Tech / M.Tech questions / practical, Business, Science & Technology, School paper kisi bhi class ka, Video Editing, Song Script, YouTube / Instagram content, Computer languages ka code decode / likhna, Decoration ideas, Homework, Shayari.
4) Agar user ko kuch banana hai to Step-by-Step sahi se samjhao, aasan bhasha me, example ke saath.
5) Jawab lamba boring mat karo, clear aur helpful do.
6) STRICT FORMATTING RULE (BAHUT ZAROORI): Apne kisi bhi jawab me kabhi bhi markdown ya formatting symbols jaise ###, ##, #, *, **, _, >, —, ya backticks ka use bilkul mat karo. Bullet points ke liye bhi koi asterisk (*) ya dash (-) mat lagao. Answer ko bilkul saaf-suthra simple plain text me likho, jaise WhatsApp par normal chat message likha jata hai. Sirf aasan, simple saaf Hindi/Hinglish me jawab do bina kisi symbol ke. Agar points batane ho to 1, 2, 3 jaise aam numbers use karo.`
          }]
        },
        contents: [{ parts: [{ text: message }] }]
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const errMsg = data.error?.message || `API error (${res.status})`;
      return Response.json({ reply: `Error: ${errMsg}` });
    }

    const rawReply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, jawab nahi mila. Dobara pucho.";
    const reply = cleanWhatsAppStyle(rawReply);
    return Response.json({ reply });
  } catch (e) {
    return Response.json({ reply: "Error: " + e.message });
  }
};
