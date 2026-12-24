/** 选模型面板（`ModelPickerSheet`）吃的数据：左边一列分组，右边是分组里的模型。各业务把自己的目录整理成这个形状。 */
export interface ModelPickerItem {
  /** 整个面板里唯一，选中的就是它。 */
  id: string;
  name: string;
  /** 厂家 key；给了就显示厂家图标。 */
  maker?: string;
  tags?: ReadonlyArray<{ label: string; warn?: boolean }>;
  /** 不能选的原因；能选就不给。 */
  unfit?: string | null;
}

export interface ModelPickerGroup {
  id: string;
  label: string;
  items: ModelPickerItem[];
}
