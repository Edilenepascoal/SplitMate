import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { balanceDelta, friendsReducer, initState, STORAGE_KEY } from "../reducer/friendsReducer";
import { BillFormData, FriendsContextValue, NewFriendData } from "../types";

const FriendsContext = createContext<FriendsContextValue | null>(null);

function newId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function FriendsProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(friendsReducer, undefined, initState);

    // Persistência: só a lista de amigos (com saldos) vai para o localStorage.
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.friends));
        } catch {
            // armazenamento cheio ou bloqueado: a app continua a funcionar em memória
        }
    }, [state.friends]);

    const openAddForm = useCallback(() => dispatch({ type: "OPEN_ADD_FORM" }), []);
    const closePanel = useCallback(() => dispatch({ type: "CLOSE_PANEL" }), []);

    const addFriend = useCallback(({ name, image }: NewFriendData) => {
        dispatch({
            type: "ADD_FRIEND",
            payload: { id: newId(), name: name.trim(), image: image.trim(), balance: 0 },
        });
    }, []);

    // Clicar em "Dividir" seleciona; clicar em "Fechar" (mesmo amigo) fecha.
    const toggleSelect = useCallback(
        (id: string) => {
            if (state.selectedId === id) dispatch({ type: "CLOSE_PANEL" });
            else dispatch({ type: "SELECT_FRIEND", payload: id });
        },
        [state.selectedId]
    );

    const splitBill = useCallback((id: string, bill: BillFormData) => {
        dispatch({ type: "SPLIT_BILL", payload: { id, delta: balanceDelta(bill) } });
    }, []);

    // Estado derivado: não é guardado, calcula-se a partir de selectedId.
    const selectedFriend = useMemo(
        () => state.friends.find((f) => f.id === state.selectedId) ?? null,
        [state.friends, state.selectedId]
    );

    const value = useMemo<FriendsContextValue>(
        () => ({ state, selectedFriend, openAddForm, closePanel, addFriend, toggleSelect, splitBill }),
        [state, selectedFriend, openAddForm, closePanel, addFriend, toggleSelect, splitBill]
    );

    return <FriendsContext.Provider value={value}>{children}</FriendsContext.Provider>;
}

export function useFriends(): FriendsContextValue {
    const ctx = useContext(FriendsContext);
    if (!ctx) throw new Error("useFriends tem de ser usado dentro de <FriendsProvider>.");
    return ctx;
}