import { BillFormData, Friend, FriendsAction, FriendsState } from "../types";

export const STORAGE_KEY = "splitmate:friends";

/** Amigos de exemplo, usados quando não há dados no localStorage. */
export const sampleFriends: Friend[] = [
    { id: "f-manuel", name: "Manuel", image: "", balance: -6000 },
    { id: "f-maria", name: "Maria", image: "", balance: 1000 },
    { id: "f-riccardo", name: "Riccardo", image: "", balance: 0 },
];

function isFriend(value: unknown): value is Friend {
    if (typeof value !== "object" || value === null) return false;
    const v = value as Record<string, unknown>;
    return (
        typeof v.id === "string" &&
        typeof v.name === "string" &&
        typeof v.image === "string" &&
        typeof v.balance === "number"
    );
}

/** Inicialização preguiçosa do useReducer: lê o localStorage uma única vez. */
export function initState(): FriendsState {
    let friends = sampleFriends;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed: unknown = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.every(isFriend)) friends = parsed;
        }
    } catch {
        // dados corrompidos ou localStorage indisponível → usa os exemplos
    }
    return { friends, selectedId: null, panel: "none" };
}

/**
 * Variação do saldo depois de uma divisão.
 *  - Utilizador pagou → o amigo passa a dever a parte dele (saldo sobe).
 *  - Amigo pagou     → o utilizador passa a dever a sua parte (saldo desce).
 */
export function balanceDelta({ total, userExpense, paidBy }: BillFormData): number {
    const friendExpense = total - userExpense;
    return paidBy === "user" ? friendExpense : -userExpense;
}

export function friendsReducer(state: FriendsState, action: FriendsAction): FriendsState {
    switch (action.type) {
        case "OPEN_ADD_FORM":
            return { ...state, panel: "add", selectedId: null };

        case "CLOSE_PANEL":
            return { ...state, panel: "none", selectedId: null };

        case "ADD_FRIEND":
            return {
                ...state,
                friends: [...state.friends, action.payload],
                panel: "none",
            };

        case "SELECT_FRIEND":
            return { ...state, selectedId: action.payload, panel: "bill" };

        case "UPDATE_BALANCE":
            return {
                ...state,
                friends: state.friends.map((f) =>
                    f.id === action.payload.id ? { ...f, balance: f.balance + action.payload.delta } : f
                ),
            };

        case "SPLIT_BILL": {
            // Atualiza o saldo e devolve a área direita ao estado inicial.
            const updated = friendsReducer(state, { type: "UPDATE_BALANCE", payload: action.payload });
            return { ...updated, selectedId: null, panel: "none" };
        }

        default: {
            const exhaustive: never = action;
            return exhaustive;
        }
    }
}