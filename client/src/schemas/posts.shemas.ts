export interface PostType {
  _id?: string
  title: string
  summary?: string
  content: string
  user: string
  url: string
  topic: string
  total_view?: number
  created_at?: Date
  created_by?: string
  updated_at?: Date
  updated_by?: string
}
