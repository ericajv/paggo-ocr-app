import { api,  } from '@/lib/api/httpclient';
import { AxiosError } from 'axios';

export type Conversation = {
  id: string
  prompt: string
  response: string
}

export type Upload = {
  id: string
  userId: string
  inputFileKey: string | null
  outputFileKey: string | null
  status: string
  ocrResult: string | null
  ocrConfidence: number | null
  createdAt: string
  updatedAt: string
  conversations?: Conversation[]
}

export interface UploadResponse {
  upload: Upload
}

export interface UploadsResponse {
  uploads: Upload[]
}

export async function uploadImage(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append("file", file)

  try {
    const { data } = await api.post<UploadResponse>('/uploads', formData)
    return data
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new Error(error.response?.data?.message);
    }

    throw error;
  }
}

export async function getUploads(): Promise<UploadsResponse> {
  try {
    const { data } = await api.get<UploadsResponse>('/uploads')
    return data
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new Error(error.response?.data?.message);
    }

    throw error;
  }
}

export async function generatePDF(uploadId: string) {
  try {
    const { data } = await api.post<UploadsResponse>('/generate-pdf', {
      uploadId
    })
    return data
  } catch (error) {
    if (error instanceof AxiosError) {
      throw new Error(error.response?.data?.message);
    }

    throw error;
  }
}
