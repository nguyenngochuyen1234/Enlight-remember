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

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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
