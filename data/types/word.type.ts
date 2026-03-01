export interface Word {
  id: string;
  word: string;
  definition: string;
  ipa?: string;
  example?: string;
  image_uri?: string;
  audio_uri?: string;
  folder_id?: string;
  status: number;
  study_time?: number;
  created_at?: number;
  updated_at?: number;
}
