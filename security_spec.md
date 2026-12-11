# Especificação de Segurança Firestore — Economizei

## 1. Invariantes de Dados
1. Nenhum documento fora de `/users/{userId}` e suas subcoleções (`transactions`, `categories`) pode ser lido ou gravado.
2. Apenas usuários autenticados com e-mail verificado (`request.auth.token.email_verified == true`) podem ler ou gravar seus próprios documentos.
3. Um documento de lançamento (`transactions`) ou categoria (`categories`) só pode ser criado se o documento pai `/users/{userId}` existir (Master Gate) e `ownerId == request.auth.uid`.
4. Campos imutáveis (`uid`, `ownerId`, `createdAt`) não podem ser alterados após a criação; timestamps (`createdAt`, `updatedAt`) devem corresponder exatamente a `request.time`.
5. Nenhuma propriedade extra ("shadow field") é aceita em criação ou atualização (`hasOnly` + `affectedKeys().hasOnly()`).
6. Todos os IDs de caminho seguem `^[a-zA-Z0-9_\-]+$` com limite máximo de 128 caracteres; todas as strings possuem limite de tamanho e valores numéricos possuem faixa válida.

## 2. Payloads "Dirty Dozen" (Devem Retornar PERMISSION_DENIED)
1. **Identity Spoofing (Create Transaction)**: Usuário A tenta criar `/users/userA/transactions/t1` com `ownerId: "userB"`.
2. **Cross-Tenant Read**: Usuário A tenta ler `/users/userB` ou listar `/users/userB/transactions`.
3. **Unverified Email Write**: Usuário autenticado com `email_verified: false` tenta criar perfil ou lançamento.
4. **Shadow Field Injection (Create)**: Usuário A envia `{ ..., isAdmin: true }` em `/users/userA/transactions/t1`.
5. **Shadow Field Injection (Update)**: Usuário A atualiza `amount` e injeta `{ approved: true }` em `transactions/t1`.
6. **Immutable Field Tampering**: Usuário A tenta alterar `ownerId` ou `createdAt` durante um `update`.
7. **Client Timestamp Forgery**: Usuário A envia `createdAt` no passado em vez de `request.time`.
8. **Invalid ID Poisoning**: Usuário A tenta criar documento com ID contendo espaços/caracteres inválidos ou > 128 bytes.
9. **Negative or Zero Amount**: Usuário A tenta gravar `amount: -500` ou `amount: 0` em `transactions`.
10. **Oversized Description (Denial of Wallet)**: Usuário A envia `description` com 500 caracteres (> 120).
11. **Invalid Month/Date Format**: Usuário A envia `month: "2026-13"` ou `date: "invalid"`.
12. **Orphaned Subcollection Write**: Usuário tenta criar transação sem que o documento pai `/users/{userId}` exista.
