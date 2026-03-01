// src/data/sqlite/db.ts
import * as SQLite from "expo-sqlite";

export const dbPromise = SQLite.openDatabaseAsync("app.db");
