// Tipos partilhados pela aplicação SplitMate.

/**
 * Um amigo da lista.
 * Convenção do saldo (balance):
 *   > 0  → o amigo deve dinheiro ao utilizador
 *   < 0  → o utilizador deve dinheiro ao amigo
 *   = 0  → está tudo acertado
 */
export interface Friend {
    id: string;
    name: string;
    image: string; // URL da fotografia; string vazia → usam-se as iniciais
    balance: number;
}

/** Painel apresentado na área direita. */
export type Panel = "none" | "add" | "bill";

/** Estado global gerido pelo reducer. */
export interface FriendsState {
    friends: Friend[];
    selectedId: string | null;
    panel: Panel;
}

/** Quem pagou a conta. */
export type Payer = "user" | "friend";

/** Dados do formulário de divisão de despesas. */
export interface BillFormData {
    total: number;
    userExpense: number;
    paidBy: Payer;
}

/** Dados do formulário de novo amigo. */
export interface NewFriendData {
    name: string;
    image: string;
}

/** Ações aceites pelo reducer (união discriminada pelo campo type). */
export type FriendsAction =
    | { type: "OPEN_ADD_FORM" }
    | { type: "CLOSE_PANEL" }
    | { type: "ADD_FRIEND"; payload: Friend }
    | { type: "SELECT_FRIEND"; payload: string }
    | { type: "UPDATE_BALANCE"; payload: { id: string; delta: number } }
    | { type: "SPLIT_BILL"; payload: { id: string; delta: number } };

/** O que o FriendsContext disponibiliza aos componentes. */
export interface FriendsContextValue {
    state: FriendsState;
    selectedFriend: Friend | null;
    openAddForm: () => void;
    closePanel: () => void;
    addFriend: (data: NewFriendData) => void;
    toggleSelect: (id: string) => void;
    splitBill: (id: string, bill: BillFormData) => void;
}