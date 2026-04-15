import { GoogleGenerativeAI } from "@google/generative-ai";

// Source API key from environment variable (.env file)
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || ""; 
const genAI = new GoogleGenerativeAI(API_KEY);

export interface SentenceEvaluation {
  score: number; // 0-100
  feedback: string;
  isPassed: boolean;
}

export async function evaluateSentence(word: string, sentence: string): Promise<SentenceEvaluation> {
  if (!API_KEY) {
    throw new Error("Missing Gemini API Key. Please add it in service/gemini.service.ts");
  }

  console.log("Using Gemini model:", "gemini-2.5-flash");
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `Bạn là một giáo viên tiếng Anh chuyên nghiệp.
Hãy đánh giá câu đặt cho từ vựng "${word}".
Câu của người dùng: "${sentence}"

Yêu cầu đánh giá:
1. Câu phải có chứa từ vựng "${word}" (không phân biệt hoa thường).
2. Câu phải đúng ngữ pháp và có ý nghĩa.
3. Cho điểm từ 0 đến 100 dựa trên độ chính xác và tự nhiên.
4. Đưa ra phản hồi ngắn gọn bằng tiếng Việt.

Trả về kết quả dưới dạng JSON với cấu trúc sau (và KHÔNG có thêm văn bản nào khác):
{
  "score": number, 
  "feedback": "string",
  "isCorrect": boolean
}
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean JSON if it has markdown formatting
    const jsonString = text.replace(/```json|```/g, "").trim();
    const evaluation = JSON.parse(jsonString);

    return {
      score: evaluation.score,
      feedback: evaluation.feedback,
      isPassed: evaluation.score >= 70
    };
  } catch (error) {
    console.error("Gemini Evaluation Error:", error);
    throw error;
  }
}

export async function generateAIWordData(word: string): Promise<{
    definition: string;
    ipa: string;
    example: string;
}> {
  if (!API_KEY) {
      throw new Error("Missing Gemini API Key. Please add it in service/gemini.service.ts");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `Bạn là một từ điển Anh-Việt thông minh.
    Hãy cung cấp thông tin chi tiết cho từ tiếng Anh: "${word}".
    
    Yêu cầu:
    1. definition: Định nghĩa ngắn gọn bằng tiếng Việt kèm theo nghĩa tiếng Anh trong ngoặc đơn.
    2. ipa: Phiên âm quốc tế (IPA) chính xác nhất của từ này (không kèm dấu ngoặc / /).
    3. example: Một câu ví dụ tiếng Anh hay, tự nhiên sử dụng từ "${word}".
    
    Trả về kết quả dưới dạng JSON với cấu trúc sau:
    {
      "definition": "string",
      "ipa": "string",
      "example": "string"
    }
    KHÔNG trả về bất kỳ văn bản nào ngoài JSON.`;

  try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonString = text.replace(/```json|```/g, "").trim();
      const data = JSON.parse(jsonString);

      return {
          definition: data.definition,
          ipa: data.ipa ? `/${data.ipa.replace(/\//g, "")}/` : "",
          example: data.example
      };
  } catch (error) {
      console.error("Gemini Word Generation Error:", error);
      throw error;
  }
}
