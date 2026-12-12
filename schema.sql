CREATE TABLE IF NOT EXISTS itens (
  col        TEXT    NOT NULL,          -- 'produtos' ou 'vendas'
  id         TEXT    NOT NULL,
  data       TEXT    NOT NULL,          -- JSON do item
  atualizado INTEGER NOT NULL,          -- timestamp (ms)
  PRIMARY KEY (col, id)
);
