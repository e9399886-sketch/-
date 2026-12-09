require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzePatientFeedback(patientText) {
  try {
    // 使用 flash 模型速度快，適合即時分析
    // 如果您的 Key 還是只能用 gemini-pro，請將 model 改回 "gemini-pro" 並移除 generationConfig
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.5-flash", 
      generationConfig: { responseMimeType: "application/json" } 
    });

    // --- 這裡是最關鍵的 Prompt 修改 ---
    const prompt = `
      你是一位專業的醫療個案管理師與心理分析師。
      請分析以下病人的主訴內容，並回傳嚴格的 JSON 格式數據。

      請分析以下維度：
      1. "emotion": 病人的核心情緒 (如：焦慮、憤怒、無助、感激、平靜)。
      2. "urgency_score": 評估急迫性分數 (1-10分，10代表需要立即醫療介入)。
      3. "symptoms": 提到的具體生理症狀 (Array string，若無則回傳空陣列)。
      4. "needs_human_intervention": 是否建議醫護人員介入 (Boolean)。
      5. "summary": 一句話簡短摘要給醫生看。

      病人自述內容：
      "${patientText}"
    `;

    console.log("正在分析病人語意...");

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonResult = JSON.parse(text);
    console.log("--------------------------------");
    console.log("分析結果:", JSON.stringify(jsonResult, null, 2));
    
    return jsonResult;

  } catch (error) {
    console.error("發生錯誤:", error);
  }
}

// --- 模擬病人輸入 (User Review) ---
// 案例 1：藥物副作用 (高風險)
const patientInput1 = "醫生開的那個血壓藥，我吃了之後頭非常暈，剛剛差點在浴室跌倒，我現在不敢再吃了，能不能換藥？我很害怕。";

// 案例 2：回診狀況良好 (低風險)
const patientInput2 = "傷口復原得不錯，已經不痛了，謝謝醫生的照顧，我想問下禮拜可以開始運動嗎？";

// 案例 3：回診狀況良好 (超高風險)
const patientInput3 = "無法躺臥，無法工作，與人相處無法靠近，但可以獨立作業，是否可以再治療";

// 執行分析 (您可以切換變數測試)
analyzePatientFeedback(patientInput3);
