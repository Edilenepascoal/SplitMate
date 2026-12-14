# SplitMate

Trabalho Prático de Linguagens e Tecnologias Web — aplicação em React + TypeScript para gerir amigos e dividir despesas. Funciona só no frontend (sem API nem base de dados).

**Autora:** Edilene Pascoal

## Como executar

```bash
npm install
npm start
```

A aplicação abre em http://localhost:3000.

## Funcionalidades

- Lista de amigos com avatar, nome, saldo e botão "Dividir".
- Adicionar amigo (nome obrigatório, fotografia opcional), com validação.
- Dividir uma despesa: valor total, despesa do utilizador e quem pagou.
- A despesa do amigo é calculada automaticamente: `D_amigo = V_total − D_utilizador`.
- Validação: não aceita valores negativos nem despesa do utilizador maior que o total.
- Saldo com cores diferentes: verde (o amigo deve), vermelho (o utilizador deve), cinzento (acertado).
- Os dados ficam guardados no `localStorage` e mantêm-se depois de recarregar a página.
- Interface responsiva (duas colunas no computador, uma coluna no telemóvel).

## Estrutura

```
src/
  components/   Friends, Friend, AddFriendForm, Bill
  context/      FriendsContext (estado partilhado)
  reducer/      friendsReducer (operações sobre o estado)
  types/        tipos TypeScript
  styles/       CSS global, layout e componentes
  App.tsx       organiza a lista e o painel da direita
  index.tsx     ponto de entrada
```

## Regra do saldo

- Saldo positivo: o amigo deve ao utilizador. Saldo negativo: o utilizador deve ao amigo.
- Se o utilizador pagou, o saldo aumenta o valor da despesa do amigo.
- Se o amigo pagou, o saldo diminui o valor da despesa do utilizador.

## Justificação do useReducer

A aplicação tem várias operações que alteram os mesmos dados: adicionar amigo, selecionar amigo, atualizar saldo e concluir uma divisão. Algumas alteram mais de uma coisa ao mesmo tempo. Por exemplo, ao confirmar uma divisão é preciso atualizar o saldo do amigo, fechar o formulário e limpar a seleção.

Com vários `useState` separados, estas alterações ficariam espalhadas pelos componentes e podiam ficar dessincronizadas. Com o `useReducer`, cada operação é uma ação (`ADD_FRIEND`, `SELECT_FRIEND`, `SPLIT_BILL`, ...) tratada num único `switch`, num só ficheiro. Assim é mais fácil perceber como o estado muda e encontrar erros. O estado é sempre atualizado de forma imutável (com `...state` e `map`), sem alterar diretamente os objetos existentes.

## Justificação do useContext

Os componentes `Friends`, `Friend`, `AddFriendForm` e `Bill` precisam de consultar ou alterar os dados dos amigos. Sem contexto, o `App` teria de passar o estado e as funções por props até ao `Friend`, passando pelo `Friends`, que não as usa (prop drilling).

O `FriendsContext` disponibiliza o estado e funções como `addFriend` e `splitBill` a qualquer componente através do hook `useFriends()`. Os componentes ficam mais simples e independentes, e o `dispatch` do reducer fica escondido dentro do contexto.

## Estado local e estado derivado

- Os valores escritos nos formulários (nome, URL, total, despesa, quem pagou) ficam em `useState` dentro de cada formulário, porque mais nenhum componente precisa deles.
- Não são guardados valores que se podem calcular: a despesa do amigo, os totais "Deves/Devem-te" e o amigo selecionado são calculados a partir do estado existente.

## Persistência

Ao iniciar, a aplicação lê a lista de amigos do `localStorage`. Se não existir, usa uma lista de exemplo. Um `useEffect` grava a lista sempre que ela muda. Os dados só existem nesse browser e nesse computador.

## Nota técnica

O projeto usa `react-scripts` (Create React App), como pedido na estrutura do enunciado. O `package.json` fixa a versão do `@types/node` porque as versões mais recentes não são compatíveis com o TypeScript 4.9 que o `react-scripts` exige.

## Screenshots

As capturas das funcionalidades estão na pasta `screenshots/`.



