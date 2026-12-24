/**
 * 按模型产出什么来拉列表。参数名和取值照 OpenRouter 的 `GET /api/v1/models`，
 * 后端是同一套（`OutputModalities`）；这里只列后台用得上的几类。
 */
export const outputModalityValues = ['text', 'image', 'embeddings', 'rerank'] as const;

export type OutputModality = (typeof outputModalityValues)[number];

export const OutputModalityLabel: Record<OutputModality, string> = {
  text: '对话',
  image: '画图',
  embeddings: '向量化',
  rerank: '重排',
};
