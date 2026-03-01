export interface SQLiteTx {
  executeSql: (
    sql: string,
    params?: any[],
    success?: (tx: any, result: any) => void,
    error?: (tx: any, error: any) => boolean | void,
  ) => void;
}
