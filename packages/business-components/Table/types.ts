export interface TableOptions {
  label: string //表头
  prop?: string //数据列字段；操作列可以省略
  width?: string | number
  align?: "left" | "center" | "right"
  slot?: string //自定义列表模板名
  action?: boolean //是否为可操作项
  editable?: boolean //
}

export type TableRow = Record<string, unknown> & { rowEdit?: boolean }
