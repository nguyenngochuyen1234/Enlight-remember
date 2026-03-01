export interface DictionaryResult {
  definition: string;
  example: string;
  audioUrl: string | null;
  ipa: string;
  imageUrl: string | null;
}

export async function fetchWordData(word: string): Promise<DictionaryResult> {
  const [dictionaryRes, translateRes] = await Promise.all([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`),
    fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(
        word
      )}`
    ),
  ]);

  let vietnameseDefinition = "";
  if (translateRes.ok) {
    const data = await translateRes.json();
    // data[0][0][0] is the translation
    vietnameseDefinition = data[0]?.[0]?.[0] || "";
  }

  let englishDefinition = "";
  let example = "";
  let audioUrl = null;
  let ipa = "";
  // Removed automatic image generation as requested
  const imageUrl = null; 

  if (dictionaryRes.ok) {
    const data = await dictionaryRes.json();
    const entry = data[0];

    // Get IPA - try multiple sources
    ipa = entry.phonetic || 
          entry.phonetics?.find((p: any) => p.text)?.text || 
          entry.phonetics?.[0]?.text || 
          "";

    // Get Audio
    const phoneticWithAudio = entry.phonetics?.find((p: any) => p.audio && p.audio.trim() !== "");
    audioUrl = phoneticWithAudio?.audio || null;

    // Get Definition and Example
    for (const meaning of entry.meanings || []) {
      if (!englishDefinition && meaning.definitions?.[0]?.definition) {
        englishDefinition = meaning.definitions[0].definition;
      }
      const defWithExample = meaning.definitions?.find((d: any) => d.example);
      if (defWithExample) {
        example = defWithExample.example;
        if (!englishDefinition) {
          englishDefinition = defWithExample.definition;
        }
      }
      if (englishDefinition && example) break;
    }
  }

  // Use the dictionary definition if available, otherwise fallback to word translation
  const finalDefinition = englishDefinition 
    ? `${vietnameseDefinition} (${englishDefinition})`
    : vietnameseDefinition;

  return {
    definition: finalDefinition,
    example,
    audioUrl,
    ipa,
    imageUrl,
  };
}
