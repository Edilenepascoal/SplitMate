import { FormEvent, useState } from "react";
import { useFriends } from "../context/FriendsContext";
import { Avatar } from "./Friend";

function isValidUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

/** Devolve a mensagem de erro, ou null se os dados forem válidos. */
function validate(name: string, image: string, existingNames: string[]): string | null {
    const n = name.trim();
    if (n === "") return "Indica o nome do amigo antes de guardar.";
    if (n.length < 2) return "O nome deve ter pelo menos 2 caracteres.";
    if (n.length > 40) return "O nome não pode ter mais de 40 caracteres.";
    if (existingNames.includes(n.toLowerCase())) return `Já tens um amigo chamado ${n}.`;
    if (image.trim() !== "" && !isValidUrl(image.trim()))
        return "O URL da fotografia tem de começar por http:// ou https://.";
    return null;
}

export default function AddFriendForm() {
    const { state, addFriend, closePanel } = useFriends();
    const [name, setName] = useState("");
    const [image, setImage] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const existingNames = state.friends.map((f) => f.name.trim().toLowerCase());
    const error = validate(name, image, existingNames);
    // Só mostra erros depois da primeira tentativa de guardar (ou quando o nome está vazio,
    // como no design, para orientar o utilizador).
    const visibleError = submitted || name.trim() === "" ? error : null;
    const previewImage = image.trim() !== "" && isValidUrl(image.trim()) ? image.trim() : "";

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitted(true);
        if (error) return;
        addFriend({ name, image });
    }

    return (
        <section className="card panel" aria-labelledby="add-title">
            <header className="panel__head">
                <span className="icon-badge" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M19 8v6M22 11h-6" />
                    </svg>
                </span>
                <div>
                    <h2 id="add-title">Novo amigo</h2>
                    <p className="muted">Mais um para dividir as contas!</p>
                </div>
            </header>

            <form onSubmit={handleSubmit} noValidate>
                <div className="add-grid">
                    <div className="add-grid__fields">
                        <label className="field">
                            <span className="field__label">Nome</span>
                            <input
                                className="input"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Como se chama?"
                                maxLength={40}
                                autoFocus
                                aria-invalid={visibleError !== null}
                            />
                        </label>

                        <label className="field">
                            <span className="field__label">Fotografia (URL)</span>
                            <input
                                className="input"
                                type="url"
                                value={image}
                                onChange={(e) => setImage(e.target.value)}
                                placeholder="https://i.pravatar.cc/48"
                            />
                            <span className="field__hint">Opcional. Se ficar vazio, usamos as iniciais do nome.</span>
                        </label>
                    </div>

                    <div className="preview" aria-live="polite">
                        <Avatar name={name} image={previewImage} tone="dark" size="lg" />
                        <span className="preview__label">
                            {name.trim() ? name.trim() : "Pré-visualização do avatar"}
                        </span>
                    </div>
                </div>

                {visibleError && (
                    <p className="alert alert--error" role="alert">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
                        </svg>
                        {visibleError}
                    </p>
                )}

                <div className="actions">
                    <button type="submit" className="btn btn--primary btn--grow" disabled={error !== null}>
                        Adicionar amigo <span aria-hidden="true">→</span>
                    </button>
                    <button type="button" className="btn btn--outline" onClick={closePanel}>
                        Cancelar
                    </button>
                </div>
            </form>
        </section>
    );
}