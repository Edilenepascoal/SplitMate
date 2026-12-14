import { useEffect, useState } from "react";
import { useFriends } from "../context/FriendsContext";
import { Friend as FriendType } from "../types";

// ---------- utilitários de apresentação (reutilizados no Bill e no AddFriendForm) ----------

export function formatCVE(value: number): string {
    return `${Math.abs(value).toLocaleString("pt-PT")} CVE`;
}

export function balanceMessage(name: string, balance: number): string {
    if (balance > 0) return `${name} deve-te ${formatCVE(balance)}.`;
    if (balance < 0) return `Deves ${formatCVE(balance)} a ${name}.`;
    return "Está tudo acertado.";
}

export function balanceTone(balance: number): "positive" | "negative" | "neutral" {
    return balance > 0 ? "positive" : balance < 0 ? "negative" : "neutral";
}

export function initials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface AvatarProps {
    name: string;
    image: string;
    tone?: "positive" | "negative" | "neutral" | "dark";
    size?: "md" | "lg";
}

/** Mostra a fotografia; se não existir ou falhar a carregar, mostra as iniciais. */
export function Avatar({ name, image, tone = "neutral", size = "md" }: AvatarProps) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [image]);

    const showImage = image.trim() !== "" && !failed;
    return (
        <span className={`avatar avatar--${tone} avatar--${size}`} aria-hidden="true">
            {showImage ? (
                <img src={image} alt="" onError={() => setFailed(true)} />
            ) : (
                initials(name)
            )}
        </span>
    );
}

// ---------- cartão do amigo ----------

interface FriendProps {
    friend: FriendType;
}

export default function Friend({ friend }: FriendProps) {
    const { state, toggleSelect } = useFriends();
    const isSelected = state.selectedId === friend.id;
    const tone = balanceTone(friend.balance);

    return (
        <li className={`friend ${isSelected ? "friend--selected" : ""}`}>
            <Avatar name={friend.name} image={friend.image} tone={tone} />
            <div className="friend__info">
                <h3 className="friend__name">{friend.name}</h3>
                <p className={`friend__balance friend__balance--${tone}`}>
                    {balanceMessage(friend.name, friend.balance)}
                </p>
            </div>
            <button
                type="button"
                className={`btn btn--sm ${isSelected ? "btn--dark" : "btn--outline"}`}
                onClick={() => toggleSelect(friend.id)}
                aria-pressed={isSelected}
            >
                {isSelected ? "Fechar" : <>Dividir <span aria-hidden="true">→</span></>}
            </button>
        </li>
    );
}